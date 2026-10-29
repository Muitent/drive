export const FILES_UPDATED_EVENT = "drive:files-updated";

export type DriveFile = {
  id: string;
  name: string;
  size?: number;
  updatedAt?: string;
  type?: string;
};

function isDriveFile(value: unknown): value is DriveFile {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "name" in value &&
    typeof value.name === "string" &&
    (!("size" in value) ||
      typeof value.size === "number" ||
      value.size === null) &&
    (!("updatedAt" in value) ||
      typeof value.updatedAt === "string" ||
      value.updatedAt === null) &&
    (!("type" in value) ||
      typeof value.type === "string" ||
      value.type === null)
  );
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

  if (!files || !files.every(isDriveFile)) {
    return null;
  }

  return files.map((file) => ({
    id: file.id,
    name: file.name,
    ...(typeof file.size === "number" ? { size: file.size } : {}),
    ...(typeof file.updatedAt === "string"
      ? { updatedAt: file.updatedAt }
      : {}),
    ...(typeof file.type === "string" ? { type: file.type } : {}),
  }));
}
