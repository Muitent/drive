"use client";

import { DashboardHeading } from "@/components/drive/dashboard-heading";
import {
  driveParentMatchesPath,
  FILES_UPDATED_EVENT,
  parseDriveListing,
  type DriveFile,
  type DriveFolder,
} from "@/components/drive/file-data";
import {
  DriveBrowserControls,
  type DriveFilter,
  type DriveView,
  type SortOrder,
} from "@/components/drive/drive-browser-controls";
import { DriveBreadcrumbs } from "@/components/drive/drive-breadcrumbs";
import {
  DriveItemGrid,
  type DriveBrowserItem,
} from "@/components/drive/drive-item-grid";
import { DriveIcon } from "@/components/drive/icon";
import { SessionAccessMessage } from "@/components/drive/session-access-message";
import {
  api,
  getAuthorizationIssue,
  type AuthorizationIssue,
} from "@/libs/api";
import { useCallback, useEffect, useMemo, useState } from "react";

export function DashboardContent() {
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [folders, setFolders] = useState<DriveFolder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [authorizationIssue, setAuthorizationIssue] =
    useState<AuthorizationIssue | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<DriveFilter>("all");
  const [view, setView] = useState<DriveView>("grid");
  const [sortOrder, setSortOrder] = useState<SortOrder>("name-asc");
  const [currentFolderPath, setCurrentFolderPath] = useState("/");

  const loadFiles = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const folderEndpoint =
        currentFolderPath === "/"
          ? "/api/files"
          : `/api/files/${currentFolderPath
              .split("/")
              .filter(Boolean)
              .map(encodeURIComponent)
              .join("/")}`;
      const response = await api<unknown>(folderEndpoint, { method: "GET" });
      if (response.error) {
        setAuthorizationIssue(getAuthorizationIssue(response));
        setError(response.error);
      } else {
        const listing = parseDriveListing(response.data);
        if (!listing) {
          setError("The server returned an unexpected files response.");
        } else {
          setAuthorizationIssue(null);
          setFiles(listing.files);
          setFolders(listing.folders);
        }
      }
    } catch (loadError) {
      setAuthorizationIssue(null);
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load your files. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [currentFolderPath]);

  useEffect(() => {
    const initialLoad = window.setTimeout(() => void loadFiles(), 0);
    window.addEventListener(FILES_UPDATED_EVENT, loadFiles);
    return () => {
      window.clearTimeout(initialLoad);
      window.removeEventListener(FILES_UPDATED_EVENT, loadFiles);
    };
  }, [loadFiles]);

  const currentFiles = useMemo(
    () =>
      files.filter(
        (file) => driveParentMatchesPath(file.parent, currentFolderPath),
      ),
    [currentFolderPath, files],
  );
  const currentFolders = useMemo(
    () =>
      folders.filter(
        (folder) => driveParentMatchesPath(folder.parent, currentFolderPath),
      ),
    [currentFolderPath, folders],
  );
  const imageCount = currentFiles.filter((file) =>
    file.type?.startsWith("image/"),
  ).length;
  const filteredFolders = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return filter === "images"
      ? []
      : currentFolders.filter((folder) =>
          folder.name.toLocaleLowerCase().includes(normalizedQuery),
        );
  }, [currentFolders, filter, query]);
  const filteredFiles = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return currentFiles.filter((file) => {
      const isImage = file.type?.startsWith("image/") ?? false;
      const matchesFilter =
        filter === "all" || (filter === "images" ? isImage : !isImage);
      return (
        matchesFilter &&
        file.name.toLocaleLowerCase().includes(normalizedQuery)
      );
    });
  }, [currentFiles, filter, query]);
  const sortedItems = useMemo(() => {
    const items: DriveBrowserItem[] = [
      ...filteredFolders.map((folder) => ({ kind: "folder" as const, item: folder })),
      ...filteredFiles.map((file) => ({ kind: "file" as const, item: file })),
    ];

    return items.sort((left, right) => {
      if (sortOrder === "name-asc" || sortOrder === "name-desc") {
        const comparison = left.item.name.localeCompare(right.item.name);
        return sortOrder === "name-asc" ? comparison : -comparison;
      }

      const leftDate = left.item.updatedAt
        ? new Date(left.item.updatedAt).getTime()
        : 0;
      const rightDate = right.item.updatedAt
        ? new Date(right.item.updatedAt).getTime()
        : 0;
      return sortOrder === "newest"
        ? rightDate - leftDate
        : leftDate - rightDate;
    });
  }, [filteredFiles, filteredFolders, sortOrder]);
  const hasVisibleItems = sortedItems.length > 0;

  if (authorizationIssue) {
    return <SessionAccessMessage issue={authorizationIssue} />;
  }

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <DashboardHeading folderPath={currentFolderPath} />

      <section
        aria-label="Drive overview"
        className="mt-8 grid gap-3 sm:grid-cols-3"
      >
        <div className="flex items-center justify-between rounded-2xl border border-[#e6e8df] bg-white px-5 py-4">
          <div>
            <p className="text-xs font-medium text-[#7b8179]">All files</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-[#202b25]">
              {currentFiles.length}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f0f3e9] text-[#536b42]">
            <DriveIcon name="file" className="h-5 w-5" />
          </span>
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-[#e6e8df] bg-white px-5 py-4">
          <div>
            <p className="text-xs font-medium text-[#7b8179]">Folders</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-[#202b25]">
              {currentFolders.length}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f0f3e9] text-[#536b42]">
            <DriveIcon name="folder" className="h-5 w-5" />
          </span>
        </div>
        <div className="flex items-center justify-between rounded-2xl border border-[#e6e8df] bg-white px-5 py-4">
          <div>
            <p className="text-xs font-medium text-[#7b8179]">Images</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-[#202b25]">
              {imageCount}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f0f3e9] text-[#536b42]">
            <DriveIcon name="image" className="h-5 w-5" />
          </span>
        </div>
      </section>

      <section
        aria-labelledby="recent-files-heading"
        className="mt-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="recent-files-heading"
              className="text-xl font-semibold tracking-tight text-[#202b25]"
            >
              Your files
            </h2>
            <p className="mt-1 text-sm text-[#7b8179]">
              Browse everything you&apos;ve added to Drive.
            </p>
          </div>
          <label className="flex h-10 w-full items-center gap-2.5 rounded-full border border-[#e2e5dc] bg-white px-4 text-[#899087] sm:max-w-xs">
            <DriveIcon name="search" className="h-4 w-4 shrink-0" />
            <input
              aria-label="Search files"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a file..."
              className="min-w-0 flex-1 bg-transparent text-sm text-[#27352e] outline-none placeholder:text-[#9a9f97]"
            />
          </label>
        </div>

        <DriveBreadcrumbs
          folderPath={currentFolderPath}
          onNavigate={(path) => {
            setCurrentFolderPath(path);
            setQuery("");
            setFilter("all");
          }}
        />
        <DriveBrowserControls
          filter={filter}
          onFilterChange={setFilter}
          sortOrder={sortOrder}
          onSortChange={setSortOrder}
          view={view}
          onViewChange={setView}
        />

        {loading ? (
          <div
            role="status"
            className="mt-5 flex min-h-52 items-center justify-center gap-3 rounded-2xl border border-[#e6e8df] bg-white text-sm text-[#7b8179]"
          >
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#e2e5dc] border-t-[#536b42]" />
            Loading your files...
          </div>
        ) : error ? (
          <div className="mt-5 rounded-2xl border border-[#e6e8df] bg-white px-6 py-12 text-center">
            <p role="alert" className="text-sm font-medium text-rose-700">
              {error}
            </p>
            <button
              type="button"
              onClick={() => void loadFiles()}
              className="mt-4 rounded-full border border-[#e2e5dc] px-4 py-2 text-sm font-semibold text-[#27352e] transition hover:bg-[#f5f6f1]"
            >
              Try again
            </button>
          </div>
        ) : !hasVisibleItems ? (
          <div className="mt-5 flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-[#d9ded2] bg-[#f7f8f3] px-6 py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e8efd9] text-[#536b42]">
              <DriveIcon
                name={
                  currentFiles.length === 0 && currentFolders.length === 0
                    ? "upload"
                    : "search"
                }
                className="h-5 w-5"
              />
            </span>
            <h3 className="mt-4 text-sm font-semibold text-[#27352e]">
              {currentFiles.length === 0 &&
              currentFolders.length === 0 &&
              currentFolderPath !== "/"
                ? "This folder is empty"
                : currentFiles.length === 0 && currentFolders.length === 0
                  ? "Your library is ready"
                : "No items match that search"}
            </h3>
            <p className="mt-1 max-w-sm text-sm leading-6 text-[#7b8179]">
              {currentFiles.length === 0 &&
              currentFolders.length === 0 &&
              currentFolderPath !== "/"
                ? "Upload a file or create a folder here."
                : currentFiles.length === 0 && currentFolders.length === 0
                  ? "Create a folder or upload your first file."
                : "Try another name or switch to a different filter."}
            </p>
          </div>
        ) : (
          <DriveItemGrid
            items={sortedItems}
            view={view}
            onOpenFolder={(folder) => {
              setCurrentFolderPath(folder.path);
              setQuery("");
              setFilter("all");
            }}
          />
        )}
      </section>
    </main>
  );
}
