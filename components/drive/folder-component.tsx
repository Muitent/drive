"use client";

import {
  FILES_UPDATED_EVENT,
  normalizeDrivePath,
} from "@/components/drive/file-data";
import { DriveIcon } from "@/components/drive/icon";
import { api } from "@/libs/api";
import { useState, type FormEvent } from "react";

type FolderComponentProps = {
  parentPath: string;
};

export function FolderComponent({ parentPath }: FolderComponentProps) {
  const [isFolderFormOpen, setIsFolderFormOpen] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [folderMessage, setFolderMessage] = useState("");
  const [folderError, setFolderError] = useState(false);

  async function handleCreateFolder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = folderName.trim();
    if (!name) {
      setFolderError(true);
      setFolderMessage("Enter a folder name.");
      return;
    }

    setIsCreatingFolder(true);
    setFolderMessage("");

    try {
      const destinationPath = normalizeDrivePath(`${parentPath}/${name}`);
      const encodedPath = destinationPath
        .split("/")
        .filter(Boolean)
        .map(encodeURIComponent)
        .join("/");
      const response = await api(`/api/files/create/${encodedPath}`, {
        method: "POST",
      });

      if (response.error) {
        setFolderError(true);
        setFolderMessage(response.error);
        return;
      }

      window.dispatchEvent(new Event(FILES_UPDATED_EVENT));
      setFolderName("");
      setIsFolderFormOpen(false);
      setFolderError(false);
      setFolderMessage(`Folder "${name}" created successfully.`);
    } catch (error) {
      setFolderError(true);
      setFolderMessage(
        error instanceof Error ? error.message : "Unable to create folder.",
      );
    } finally {
      setIsCreatingFolder(false);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setIsFolderFormOpen((isOpen) => !isOpen);
          setFolderMessage("");
        }}
        disabled={isCreatingFolder}
        className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#dfe5d6] bg-white px-5 text-sm font-semibold text-[#17241f] shadow-sm transition hover:bg-[#f5f7f1] disabled:cursor-wait disabled:opacity-70"
      >
        <DriveIcon name="folderPlus" className="h-[18px] w-[18px]" />
        New folder
      </button>
      {isFolderFormOpen && (
        <form
          onSubmit={handleCreateFolder}
          className="absolute right-0 top-full z-10 mt-2 flex w-[min(24rem,calc(100vw-2.5rem))] flex-col gap-2 rounded-2xl border border-[#e6e8df] bg-white p-4 shadow-lg"
        >
          <label
            htmlFor="new-folder-name"
            className="text-sm font-medium text-slate-700"
          >
            Folder name
          </label>
          <input
            id="new-folder-name"
            type="text"
            value={folderName}
            onChange={(event) => setFolderName(event.target.value)}
            placeholder="Folder name"
            required
            autoFocus
            disabled={isCreatingFolder}
            className="h-10 min-w-0 rounded-xl border border-[#e2e5dc] bg-white px-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#83a858] focus:ring-4 focus:ring-lime-100 disabled:opacity-70"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setIsFolderFormOpen(false);
                setFolderMessage("");
              }}
              disabled={isCreatingFolder}
              className="h-10 rounded-xl px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-70"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreatingFolder}
              className="h-10 rounded-xl bg-[#17241f] px-4 text-sm font-semibold text-white transition hover:bg-[#27352e] disabled:cursor-wait disabled:opacity-70"
            >
              {isCreatingFolder ? "Creating..." : "Create folder"}
            </button>
          </div>
        </form>
      )}
      {folderMessage && (
        <p
          role={folderError ? "alert" : "status"}
          className={`absolute left-0 top-full mt-2 w-max text-sm ${
            folderError ? "text-rose-700" : "text-[#527335]"
          }`}
        >
          {folderMessage}
        </p>
      )}
    </div>
  );
}
