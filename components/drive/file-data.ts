export const FILES_UPDATED_EVENT = "drive:files-updated";

export type DriveFile = {
  id: string;
  name: string;
  size?: number;
  updatedAt?: string;
  type?: string;
};

function parseDriveFile(value: unknown): DriveFile | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  const file = value as Record<string, unknown>;
  const id = file.id ?? file._id;
  const name = file.name ?? file.originalName;
  const size = file.size;
  const updatedAt = file.updatedAt ?? file.createdAt;
  const type = file.type ?? file.mimeType;

  if (
    typeof id !== "string" ||
    typeof name !== "string" ||
    (size !== undefined && size !== null && typeof size !== "number") ||
    (updatedAt !== undefined &&
      updatedAt !== null &&
      typeof updatedAt !== "string") ||
    (type !== undefined && type !== null && typeof type !== "string")
  ) {
    return null;
  }

  return {
    id,
    name,
    ...(typeof size === "number" ? { size } : {}),
    ...(typeof updatedAt === "string" ? { updatedAt } : {}),
    ...(typeof type === "string" ? { type } : {}),
  };
}

export function parseDriveFiles(data: unknown): DriveFile[] | null {
  const files =
    Array.isArray(data)
      ? data
      : typeof data === "object" &&
          data !== null &&
          "files" in data &&
          Array.isArray(data.files)
        ? data.files
        : null;

  if (!files) {
    return null;
  }

  const parsedFiles: DriveFile[] = [];
  for (const file of files) {
    const parsedFile = parseDriveFile(file);
    if (!parsedFile) {
      return null;
    }
    parsedFiles.push(parsedFile);
  }

  return parsedFiles;
}
