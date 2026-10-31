export const FILES_UPDATED_EVENT = "drive:files-updated";

export type DriveFile = {
  id: string;
  name: string;
  parent: string;
  size?: number;
  updatedAt?: string;
  type?: string;
};

export type DriveFolder = {
  id: string;
  name: string;
  parent: string;
  path: string;
  updatedAt?: string;
};

export type DriveListing = {
  files: DriveFile[];
  folders: DriveFolder[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function normalizeDrivePath(path?: string) {
  const segments = (path ?? "")
    .replace(/\\/g, "/")
    .split("/")
    .filter(Boolean);
  return segments.length > 0 ? `/${segments.join("/")}` : "/";
}

export function driveParentMatchesPath(parent: string, currentPath: string) {
  const normalizedParent = normalizeDrivePath(parent);
  const normalizedCurrentPath = normalizeDrivePath(currentPath);

  if (normalizedParent === normalizedCurrentPath) {
    return true;
  }

  return (
    normalizedCurrentPath !== "/" &&
    normalizedParent !== "/" &&
    normalizedCurrentPath.endsWith(normalizedParent)
  );
}

function parseDriveFile(value: unknown): DriveFile | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = value.id ?? value._id;
  const name = value.name ?? value.originalName;
  const size = value.size;
  const updatedAt = value.updatedAt ?? value.createdAt;
  const type = value.type ?? value.mimeType;
  const parent = value.parent ?? "/";

  if (
    typeof id !== "string" ||
    typeof name !== "string" ||
    typeof parent !== "string" ||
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
    parent: normalizeDrivePath(parent),
    ...(typeof size === "number" ? { size } : {}),
    ...(typeof updatedAt === "string" ? { updatedAt } : {}),
    ...(typeof type === "string" ? { type } : {}),
  };
}

function parseDriveFolder(value: unknown): DriveFolder | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = value.id ?? value._id;
  const folderName = value.name ?? value.folderName;
  const nameParts = Array.isArray(folderName)
    ? folderName.every((part) => typeof part === "string")
      ? folderName.flatMap((part) => part.split("/")).filter(Boolean)
      : null
    : typeof folderName === "string"
      ? folderName.split("/").filter(Boolean)
      : null;
  const name = nameParts?.[nameParts.length - 1] ?? null;
  const updatedAt = value.updatedAt ?? value.createdAt;
  const parent = value.parent ?? "/";
  const fullFolder = value.fullFolder;
  const fullFolderPath =
    Array.isArray(fullFolder) &&
    fullFolder.every((part) => typeof part === "string")
      ? normalizeDrivePath(fullFolder.join("/"))
      : null;

  if (
    typeof id !== "string" ||
    typeof name !== "string" ||
    !name ||
    !nameParts ||
    typeof parent !== "string" ||
    (updatedAt !== undefined &&
      updatedAt !== null &&
      typeof updatedAt !== "string")
  ) {
    return null;
  }

  return {
    id,
    name,
    parent: normalizeDrivePath(parent),
    path:
      fullFolderPath ??
      normalizeDrivePath(`${normalizeDrivePath(parent)}/${nameParts.join("/")}`),
    ...(typeof updatedAt === "string" ? { updatedAt } : {}),
  };
}

function parseItems<T>(
  values: unknown,
  parseItem: (value: unknown) => T | null,
): T[] | null {
  if (!Array.isArray(values)) {
    return null;
  }

  const parsedItems: T[] = [];
  for (const value of values) {
    const parsedItem = parseItem(value);
    if (!parsedItem) {
      return null;
    }
    parsedItems.push(parsedItem);
  }
  return parsedItems;
}

export function parseDriveListing(data: unknown): DriveListing | null {
  if (Array.isArray(data)) {
    const files = parseItems(data, parseDriveFile);
    return files ? { files, folders: [] } : null;
  }
  if (!isRecord(data)) {
    return null;
  }

  const rawFiles = data.file ?? data.files;
  const rawFolders = data.folder ?? data.folders ?? [];
  const files = parseItems(rawFiles, parseDriveFile);
  const folders = parseItems(rawFolders, parseDriveFolder);

  if (!files || !folders) {
    return null;
  }
  return { files, folders };
}
