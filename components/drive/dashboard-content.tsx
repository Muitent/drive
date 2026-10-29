"use client";

import { DashboardHeading } from "@/components/drive/dashboard-heading";
import {
  FILES_UPDATED_EVENT,
  parseDriveFiles,
  type DriveFile,
} from "@/components/drive/file-data";
import { DriveIcon } from "@/components/drive/icon";
import { SessionAccessMessage } from "@/components/drive/session-access-message";
import {
  api,
  getAuthorizationIssue,
  type AuthorizationIssue,
} from "@/libs/api";
import { useCallback, useEffect, useMemo, useState } from "react";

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
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(date);
}

function fileKind(file: DriveFile) {
  if (file.type?.startsWith("image/")) return "image";
  return "file";
}

export function DashboardContent() {
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [authorizationIssue, setAuthorizationIssue] =
    useState<AuthorizationIssue | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "images" | "other">("all");

  const loadFiles = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api<unknown>("/api/files", { method: "GET" });
      if (response.error) {
        setAuthorizationIssue(getAuthorizationIssue(response));
        setError(response.error);
      } else {
        const parsedFiles = parseDriveFiles(response.data);
        if (!parsedFiles) {
          setError("The server returned an unexpected files response.");
        } else {
          setAuthorizationIssue(null);
          setFiles(parsedFiles);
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
  }, []);

  useEffect(() => {
    const initialLoad = window.setTimeout(() => void loadFiles(), 0);
    window.addEventListener(FILES_UPDATED_EVENT, loadFiles);
    return () => {
      window.clearTimeout(initialLoad);
      window.removeEventListener(FILES_UPDATED_EVENT, loadFiles);
    };
  }, [loadFiles]);

  const imageCount = files.filter((file) => file.type?.startsWith("image/")).length;
  const filteredFiles = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return files.filter((file) => {
      const isImage = file.type?.startsWith("image/") ?? false;
      const matchesFilter =
        filter === "all" || (filter === "images" ? isImage : !isImage);
      return matchesFilter && file.name.toLocaleLowerCase().includes(normalizedQuery);
    });
  }, [files, filter, query]);

  if (authorizationIssue) {
    return <SessionAccessMessage issue={authorizationIssue} />;
  }

  return (
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <DashboardHeading />

      <section aria-label="Drive overview" className="mt-8 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-2xl border border-[#e6e8df] bg-white px-5 py-4">
          <div>
            <p className="text-xs font-medium text-[#7b8179]">All files</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-[#202b25]">
              {files.length}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f0f3e9] text-[#536b42]">
            <DriveIcon name="file" className="h-5 w-5" />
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

        <div
          aria-label="Filter files"
          className="mt-5 flex gap-2 overflow-x-auto pb-1"
        >
          {(
            [
              ["all", "Everything"],
              ["images", "Images"],
              ["other", "Other files"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                filter === value
                  ? "bg-[#27352e] text-white"
                  : "border border-[#e2e5dc] bg-white text-[#70786e] hover:border-[#c4f06a]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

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
        ) : filteredFiles.length === 0 ? (
          <div className="mt-5 flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-[#d9ded2] bg-[#f7f8f3] px-6 py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e8efd9] text-[#536b42]">
              <DriveIcon
                name={files.length === 0 ? "upload" : "search"}
                className="h-5 w-5"
              />
            </span>
            <h3 className="mt-4 text-sm font-semibold text-[#27352e]">
              {files.length === 0
                ? "Your library is ready"
                : "No files match that search"}
            </h3>
            <p className="mt-1 max-w-sm text-sm leading-6 text-[#7b8179]">
              {files.length === 0
                ? "Upload your first file and it will show up here."
                : "Try another name or switch to a different filter."}
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filteredFiles.map((file) => (
              <article
                key={file.id}
                className="group rounded-2xl border border-[#e6e8df] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#ccd7bd] hover:shadow-[0_12px_30px_-20px_rgba(39,53,46,0.4)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f0f3e9] text-[#536b42] transition group-hover:bg-[#e8efd9]">
                    <DriveIcon
                      name={fileKind(file)}
                      className="h-5 w-5"
                    />
                  </span>
                  <span className="rounded-full bg-[#f5f6f1] px-2.5 py-1 text-[10px] font-medium text-[#7b8179]">
                    {file.type?.startsWith("image/")
                      ? "IMAGE"
                      : file.type?.split("/").pop()?.toUpperCase() || "FILE"}
                  </span>
                </div>
                <h3
                  className="mt-5 truncate text-sm font-semibold text-[#27352e]"
                  title={file.name}
                >
                  {file.name}
                </h3>
                <div className="mt-2 flex items-center justify-between gap-2 text-xs text-[#8a9087]">
                  <span>{formatUpdatedAt(file.updatedAt)}</span>
                  <span>{formatFileSize(file.size)}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
