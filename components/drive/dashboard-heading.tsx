"use client";

import { DriveIcon } from "@/components/drive/icon";
import { FILES_UPDATED_EVENT } from "@/components/drive/file-data";
import { api } from "@/libs/api";
import { useProfile } from "@/components/contexts/profile-context";
import { useState, type ChangeEvent } from "react";

export function DashboardHeading() {
  const { profile } = useProfile();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadError, setUploadError] = useState(false);

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0];
    event.target.value = "";

    if (!selectedFile) {
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);
    setIsUploading(true);
    setUploadMessage("");

    try {
      const response = await api("/api/files", {
        method: "POST",
        body: formData,
      });

      if (response.error) {
        setUploadError(true);
        setUploadMessage(response.error);
        return;
      }

      window.dispatchEvent(new Event(FILES_UPDATED_EVENT));
      setUploadError(false);
      setUploadMessage(`${selectedFile.name} uploaded successfully.`);
    } catch (error) {
      setUploadError(true);
      setUploadMessage(
        error instanceof Error ? error.message : "Unable to upload file.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#65814a]">
            YOUR WORKSPACE
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.04em] text-[#202b25] sm:text-4xl">
            {profile?.name || "My Drive"}
          </h1>
          <p className="mt-2 text-sm text-[#7b8179]">
            A little more room to think.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <label
            htmlFor="upload-file"
            className={`flex h-11 items-center justify-center gap-2 rounded-full bg-[#c4f06a] px-5 text-sm font-semibold text-[#17241f] shadow-sm transition ${
              isUploading
                ? "cursor-wait opacity-70"
                : "cursor-pointer hover:bg-[#b5e45a]"
            }`}
          >
            <DriveIcon name="upload" className="h-[18px] w-[18px]" />
            {isUploading ? "Uploading..." : "Upload file"}
          </label>
          <input
            className="sr-only"
            type="file"
            id="upload-file"
            onChange={handleUpload}
            disabled={isUploading}
          />
        </div>
      </div>
      {uploadMessage && (
        <p
          role={uploadError ? "alert" : "status"}
          className={`mt-3 text-sm ${
            uploadError ? "text-rose-700" : "text-[#527335]"
          }`}
        >
          {uploadMessage}
        </p>
      )}
    </div>
  );
}
