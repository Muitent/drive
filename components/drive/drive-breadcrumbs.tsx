"use client";

import { normalizeDrivePath } from "@/components/drive/file-data";

type DriveBreadcrumbsProps = {
  folderPath: string;
  onNavigate: (path: string) => void;
};

export function DriveBreadcrumbs({
  folderPath,
  onNavigate,
}: DriveBreadcrumbsProps) {
  const segments = folderPath.split("/").filter(Boolean);
  const breadcrumbs = segments.map((segment, index) => ({
    name: segment,
    path: normalizeDrivePath(segments.slice(0, index + 1).join("/")),
  }));

  return (
    <nav
      aria-label="Folder path"
      className="mt-4 flex items-center gap-1.5 overflow-x-auto text-sm"
    >
      <button
        type="button"
        onClick={() => onNavigate("/")}
        aria-current={folderPath === "/" ? "page" : undefined}
        className={`shrink-0 rounded-md px-2 py-1 font-medium transition hover:bg-[#f0f3e9] ${
          folderPath === "/" ? "text-[#27352e]" : "text-[#65814a]"
        }`}
      >
        My Drive
      </button>
      {breadcrumbs.map((breadcrumb) => (
        <span
          key={breadcrumb.path}
          className="flex shrink-0 items-center gap-1.5"
        >
          <span aria-hidden="true" className="text-[#9a9f97]">
            /
          </span>
          <button
            type="button"
            onClick={() => onNavigate(breadcrumb.path)}
            aria-current={breadcrumb.path === folderPath ? "page" : undefined}
            className={`rounded-md px-2 py-1 font-medium capitalize transition hover:bg-[#f0f3e9] ${
              breadcrumb.path === folderPath
                ? "text-[#27352e]"
                : "text-[#65814a]"
            }`}
          >
            {breadcrumb.name}
          </button>
        </span>
      ))}
    </nav>
  );
}
