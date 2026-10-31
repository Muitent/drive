"use client";

import { FileActions } from "@/components/drive/file-actions";
import { DriveIcon } from "@/components/drive/icon";
import type { DriveFile, DriveFolder } from "@/components/drive/file-data";
import type { DriveView } from "@/components/drive/drive-browser-controls";

export type DriveBrowserItem =
  | { kind: "folder"; item: DriveFolder }
  | { kind: "file"; item: DriveFile };

type DriveItemGridProps = {
  items: DriveBrowserItem[];
  view: DriveView;
  onOpenFolder: (folder: DriveFolder) => void;
};

function formatFileSize(size?: number) {
  if (typeof size !== "number" || !Number.isFinite(size) || size < 0) {
    return "—";
  }
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  if (size < 1024 * 1024 * 1024) {
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${(size / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

function formatUpdatedAt(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
    date,
  );
}

function fileKind(file: DriveFile) {
  return file.type?.startsWith("image/") ? "image" : "file";
}

export function DriveItemGrid({
  items,
  view,
  onOpenFolder,
}: DriveItemGridProps) {
  const cardClassName = `group border border-[#e6e8df] bg-white transition duration-200 hover:border-[#ccd7bd] hover:shadow-[0_12px_24px_-18px_rgba(39,53,46,0.4)] motion-reduce:transition-none ${
    view === "grid"
      ? "rounded-xl p-3 hover:-translate-y-0.5"
      : "flex w-full items-center gap-3 rounded-xl px-3 py-2.5"
  }`;

  function renderHeader(iconName: "folder" | "file" | "image", badge: string) {
    return (
      <div
        className={`flex justify-between gap-3 ${
          view === "grid" ? "items-start" : "shrink-0 items-center"
        }`}
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#f0f3e9] text-[#536b42] transition duration-200 group-hover:scale-105 group-hover:bg-[#e8efd9] motion-reduce:transition-none">
          <DriveIcon name={iconName} className="h-4 w-4" />
        </span>
        <span className="rounded-full bg-[#f5f6f1] px-2.5 py-1 text-[10px] font-medium text-[#7b8179]">
          {badge}
        </span>
      </div>
    );
  }

  return (
    <div
      aria-label="Folders and files"
      className={`mt-5 grid gap-2 transition-[grid-template-columns] duration-300 ease-in-out motion-reduce:transition-none ${
        view === "grid"
          ? "grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5"
          : "grid-cols-1"
      }`}
    >
      {items.map(({ kind, item }) => {
        if (kind === "folder") {
          return (
            <button
              key={`folder-${item.id}`}
              type="button"
              aria-label={`Open folder ${item.name}`}
              onClick={() => onOpenFolder(item)}
              className={`${cardClassName} text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#83a858]`}
            >
              {renderHeader("folder", "FOLDER")}
              <div className={view === "row" ? "min-w-0 flex-1" : ""}>
                <h3
                  className={`truncate text-sm font-semibold text-[#27352e] ${
                    view === "grid" ? "mt-3" : ""
                  }`}
                  title={item.name}
                >
                  {item.name}
                </h3>
                <div className="mt-2 flex items-center gap-2 text-xs text-[#8a9087]">
                  <span>{formatUpdatedAt(item.updatedAt)}</span>
                </div>
              </div>
            </button>
          );
        }

        return (
          <article key={`file-${item.id}`} className={cardClassName}>
            {renderHeader(
              fileKind(item),
              item.type?.startsWith("image/")
                ? "IMAGE"
                : item.type?.split("/").pop()?.toUpperCase() || "FILE",
            )}
            <FileActions file={item} layout={view}>
              <div className="mt-2 flex items-center justify-between gap-2 text-xs text-[#8a9087]">
                <span>{formatUpdatedAt(item.updatedAt)}</span>
                <span>{formatFileSize(item.size)}</span>
              </div>
            </FileActions>
          </article>
        );
      })}
    </div>
  );
}
