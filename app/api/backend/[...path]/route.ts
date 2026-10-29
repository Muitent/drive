import { cookies } from "next/headers";

const API_PATHS = new Set([
  "/api/files",
  "/api/login",
  "/api/me",
  "/api/register",
]);
const PROTECTED_API_PATHS = new Set(["/api/files", "/api/me"]);

function forwardAuthCookie(setCookie: string): string | null {
  const [cookiePair, ...attributes] = setCookie.split(";");
  const separator = cookiePair.indexOf("=");

  if (separator < 0 || cookiePair.slice(0, separator).trim() !== "auth.sid") {
    return null;
  }

  const forwardedAttributes = attributes.filter(
    (attribute) => !/^\s*domain\s*=/i.test(attribute),
  );
  if (!forwardedAttributes.some((attribute) => /^\s*path\s*=/i.test(attribute))) {
    forwardedAttributes.push(" Path=/");
  }
  if (!forwardedAttributes.some((attribute) => /^\s*httponly\s*$/i.test(attribute))) {
    forwardedAttributes.push(" HttpOnly");
  }
  if (!forwardedAttributes.some((attribute) => /^\s*samesite\s*=/i.test(attribute))) {
    forwardedAttributes.push(" SameSite=Lax");
  }
  if (
    process.env.NODE_ENV === "production" &&
    !forwardedAttributes.some((attribute) => /^\s*secure\s*$/i.test(attribute))
  ) {
    forwardedAttributes.push(" Secure");
  }

  return [cookiePair, ...forwardedAttributes].join(";");
}

async function proxyRequest(request: Request) {
  const requestUrl = new URL(request.url);
  const backendPath = requestUrl.pathname.replace(/^\/api\/backend(?=\/)/, "");

  if (!API_PATHS.has(backendPath)) {
    return Response.json({ error: "API endpoint not found." }, { status: 404 });
  }

  const cookieStore = await cookies();
  const sessionId = cookieStore.get("auth.sid")?.value;
  if (PROTECTED_API_PATHS.has(backendPath) && !sessionId) {
    return Response.json(
      { error: "Your session could not be verified. Please sign in." },
      { status: 401 },
    );
  }

  const backendBaseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!backendBaseUrl) {
    return Response.json(
      { error: "The backend API URL is not configured." },
      { status: 500 },
    );
  }

  const backendUrl = new URL(backendBaseUrl);
  backendUrl.pathname = `${backendUrl.pathname.replace(/\/$/, "")}${backendPath}`;
  backendUrl.search = requestUrl.search;

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) {
    headers.set("Content-Type", contentType);
  }
  const accept = request.headers.get("accept");
  if (accept) {
    headers.set("Accept", accept);
  }
  if (sessionId) {
    headers.set("Cookie", `auth.sid=${sessionId}`);
  }

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const upstream = await fetch(backendUrl, {
    method: request.method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
    cache: "no-store",
    redirect: "manual",
  });

  const responseHeaders = new Headers();
  for (const name of ["content-type", "content-disposition"]) {
    const value = upstream.headers.get(name);
    if (value) {
      responseHeaders.set(name, value);
    }
  }
  responseHeaders.set("Cache-Control", "no-store");

  for (const setCookie of upstream.headers.getSetCookie()) {
    const authCookie = forwardAuthCookie(setCookie);
    if (authCookie) {
      responseHeaders.append("Set-Cookie", authCookie);
    }
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export const GET = proxyRequest;
export const POST = proxyRequest;
