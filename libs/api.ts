type ApiResponse<T> = {
  data: T | null;
  status: number;
  error?: string;
};

function getErrorMessage(data: unknown, status: number) {
  if (
    typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof data.error === "string"
  ) {
    return data.error;
  }

  if (
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    typeof data.message === "string"
  ) {
    return data.message;
  }

  return `Request failed with status ${status}.`;
}

export async function api<T>(
  input: string,
  init: RequestInit = {},
): Promise<ApiResponse<T>> {
  const headers = new Headers(init.headers);
  if (typeof init.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${input}`, {
    ...init,
    headers,
    credentials: "include",
  });

  if (response.status === 204) {
    return response.ok
      ? { data: null, status: response.status }
      : {
          data: null,
          status: response.status,
          error: `Request failed with status ${response.status}.`,
        };
  }

  const body = await response.text();
  let data: unknown = null;
  if (body) {
    try {
      data = JSON.parse(body);
    } catch {
      if (!response.ok) {
        const isHtml =
          response.headers.get("content-type")?.includes("text/html") ||
          /<(?:!doctype html|html[\s>])/i.test(body);
        return {
          data: null,
          status: response.status,
          error: isHtml
            ? response.status === 404
              ? "The API endpoint was not found (404). Check that the backend API is running and configured."
              : `The server returned an HTML error page (status ${response.status}).`
            : body || `Request failed with status ${response.status}.`,
        };
      }
      return {
        data: null,
        status: response.status,
        error: "The server returned an invalid response.",
      };
    }
  }

  if (!response.ok) {
    return {
      data: null,
      status: response.status,
      error: getErrorMessage(data, response.status),
    };
  }

  return { data: data as T, status: response.status };
}

export type AuthorizationIssue = "session-expired" | "not-authorized";

export function getAuthorizationIssue(
  response: Pick<ApiResponse<unknown>, "status" | "error">,
): AuthorizationIssue | null {
  if (response.status === 401) {
    return "session-expired";
  }
  if (response.status === 403) {
    return "not-authorized";
  }

  if (response.status !== 409) {
    return null;
  }

  const error = response.error ?? "";
  if (/not\s+authorized|unauthorized|forbidden/i.test(error)) {
    return "not-authorized";
  }
  if (/auth(?:entication|orization)|session|expired/i.test(error)) {
    return "session-expired";
  }

  return null;
}
