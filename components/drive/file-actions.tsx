"use client";

import { DriveIcon } from "@/components/drive/icon";
import {
  FILES_UPDATED_EVENT,
  type DriveFile,
} from "@/components/drive/file-data";
import { api } from "@/libs/api";
import { createPortal } from "react-dom";
import { useState, type FormEvent, type ReactNode } from "react";

type FileActionsProps = {
  file: DriveFile;
  children: ReactNode;
  layout?: "grid" | "row";
};

export function FileActions({
  file,
  children,
  layout = "grid",
}: FileActionsProps) {
  const [showRenameDialog, setShowRenameDialog] = useState(false);
  const extensionIndex = file.name.lastIndexOf(".");
  const extension =
    extensionIndex > 0 ? file.name.slice(extensionIndex) : "";
  const currentBaseName = extension
    ? file.name.slice(0, extensionIndex)
    : file.name;
  const [editName, setEditName] = useState(currentBaseName);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  async function renameFile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = editName.trim();
    if (!name) {
      setError("File name cannot be empty.");
      return;
    }
    if (name === currentBaseName) {
      setShowRenameDialog(false);
      setError("");
      return;
    }

    setIsPending(true);
    setError("");
    try {
      const response = await api(`/api/files/${encodeURIComponent(file.id)}`, {
        method: "PATCH",
        body: JSON.stringify({ name: `${name}${extension}` }),
      });
      if (response.error) {
        setError(response.error);
        return;
      }
      setShowRenameDialog(false);
      window.dispatchEvent(new Event(FILES_UPDATED_EVENT));
    } catch (renameError) {
      setError(
        renameError instanceof Error
          ? renameError.message
          : "Unable to rename file. Please try again.",
      );
    } finally {
      setIsPending(false);
    }
  }

  async function deleteFile() {
    setIsPending(true);
    setError("");
    try {
      const response = await api(`/api/files/${encodeURIComponent(file.id)}`, {
        method: "DELETE",
      });
      if (response.error) {
        setError(response.error);
        return;
      }
      setShowDeleteConfirmation(false);
      window.dispatchEvent(new Event(FILES_UPDATED_EVENT));
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete file. Please try again.",
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <>
      <div className={layout === "row" ? "min-w-0 flex-1" : undefined}>
        <h3
          className={`truncate text-sm font-semibold text-[#27352e] ${
            layout === "row" ? "" : "mt-3"
          }`}
          title={file.name}
        >
          {file.name}
        </h3>
        {children}
        {error && !showRenameDialog && !showDeleteConfirmation && (
          <p role="alert" className="mt-2 text-xs text-rose-700">
            {error}
          </p>
        )}
      </div>
      <div
        className={`flex justify-end gap-1.5 border-[#edf0e8] ${
          layout === "row" ? "shrink-0" : "mt-3 border-t pt-2"
        }`}
      >
        <button
          type="button"
          aria-label={`Rename ${file.name}`}
          disabled={isPending}
          onClick={() => {
            setEditName(currentBaseName);
            setError("");
            setShowRenameDialog(true);
          }}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#536b42] transition hover:bg-[#f0f3e9] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <DriveIcon name="edit" className="h-3.5 w-3.5" />
          Rename
        </button>
        <button
          type="button"
          aria-label={`Delete ${file.name}`}
          disabled={isPending}
          onClick={() => {
            setError("");
            setShowDeleteConfirmation(true);
          }}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <DriveIcon name="trash" className="h-3.5 w-3.5" />
          Delete
        </button>
      </div>
      {showRenameDialog &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#17241f]/50 p-4"
            onClick={() => {
              if (!isPending) setShowRenameDialog(false);
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby={`rename-title-${file.id}`}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
              onClick={(event) => event.stopPropagation()}
            >
              <h2
                id={`rename-title-${file.id}`}
                className="text-lg font-semibold text-[#202b25]"
              >
                Rename file
              </h2>
              <p className="mt-2 break-words text-sm text-[#7b8179]">
                Enter a new name for{" "}
                <span className="font-medium text-[#27352e]">{file.name}</span>.
                {extension && " The file extension will be preserved."}
              </p>
              <form className="mt-5" onSubmit={renameFile}>
                <label
                  htmlFor={`rename-input-${file.id}`}
                  className="mb-2 block text-sm font-medium text-[#536057]"
                >
                  File name
                </label>
                <div className="flex gap-2">
                  <input
                    id={`rename-input-${file.id}`}
                    aria-label={`New name for ${file.name}${extension ? ` (extension ${extension} is preserved)` : ""}`}
                    autoFocus
                    value={editName}
                    onChange={(event) => setEditName(event.target.value)}
                    disabled={isPending}
                    className="min-w-0 flex-1 rounded-lg border border-[#e2e5dc] px-3 py-2 text-sm outline-none focus:border-[#83a858]"
                  />
                  {extension && (
                    <span className="flex items-center rounded-lg bg-[#f5f6f1] px-3 text-sm text-[#7b8179]">
                      {extension}
                    </span>
                  )}
                </div>
                {error && (
                  <p role="alert" className="mt-3 text-sm text-rose-700">
                    {error}
                  </p>
                )}
                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => {
                      setShowRenameDialog(false);
                      setEditName(currentBaseName);
                      setError("");
                    }}
                    className="cursor-pointer rounded-full border border-[#e2e5dc] px-4 py-2 text-sm font-semibold text-[#536057] transition hover:bg-[#f5f6f1] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="cursor-pointer rounded-full bg-[#27352e] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#17241f] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isPending ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </form>
            </section>
          </div>,
          document.body,
        )}
      {showDeleteConfirmation &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#17241f]/50 p-4"
            onClick={() => {
              if (!isPending) setShowDeleteConfirmation(false);
            }}
          >
            <section
              role="alertdialog"
              aria-modal="true"
              aria-labelledby={`delete-title-${file.id}`}
              aria-describedby={`delete-description-${file.id}`}
              className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
              onClick={(event) => event.stopPropagation()}
            >
              <h2
                id={`delete-title-${file.id}`}
                className="text-lg font-semibold text-[#202b25]"
              >
                Delete this file?
              </h2>
              <p
                id={`delete-description-${file.id}`}
                className="mt-2 break-words text-sm leading-6 text-[#7b8179]"
              >
                <span className="font-medium text-[#27352e]">{file.name}</span>{" "}
                will be permanently deleted. This action cannot be undone.
              </p>
              {error && (
                <p role="alert" className="mt-3 text-sm text-rose-700">
                  {error}
                </p>
              )}
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => setShowDeleteConfirmation(false)}
                  className="cursor-pointer rounded-full border border-[#e2e5dc] px-4 py-2 text-sm font-semibold text-[#536057] transition hover:bg-[#f5f6f1] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => void deleteFile()}
                  className="cursor-pointer rounded-full bg-rose-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isPending ? "Deleting..." : "Delete file"}
                </button>
              </div>
            </section>
          </div>,
          document.body,
        )}
    </>
  );
}
