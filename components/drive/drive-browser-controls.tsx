"use client";

import { DriveIcon } from "@/components/drive/icon";
import { useEffect, useRef, useState } from "react";

const sortOptions = [
  { value: "name-asc", label: "Name A–Z", description: "Alphabetical order" },
  { value: "name-desc", label: "Name Z–A", description: "Reverse alphabetical" },
  { value: "newest", label: "Newest first", description: "Most recent items" },
  { value: "oldest", label: "Oldest first", description: "Earliest items" },
] as const;

export type SortOrder = (typeof sortOptions)[number]["value"];
export type DriveFilter = "all" | "images" | "other";
export type DriveView = "grid" | "row";

type DriveBrowserControlsProps = {
  filter: DriveFilter;
  onFilterChange: (filter: DriveFilter) => void;
  sortOrder: SortOrder;
  onSortChange: (sortOrder: SortOrder) => void;
  view: DriveView;
  onViewChange: (view: DriveView) => void;
};

export function DriveBrowserControls({
  filter,
  onFilterChange,
  sortOrder,
  onSortChange,
  view,
  onViewChange,
}: DriveBrowserControlsProps) {
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const sortMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isSortMenuOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !sortMenuRef.current?.contains(event.target)
      ) {
        setIsSortMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsSortMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSortMenuOpen]);

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
      <div role="group" aria-label="Filter files" className="flex gap-2 overflow-x-auto pb-1">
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
            onClick={() => onFilterChange(value)}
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

      <div className="ml-auto flex items-center gap-2">
        <div className="relative" ref={sortMenuRef}>
          <button
            type="button"
            aria-haspopup="true"
            aria-expanded={isSortMenuOpen}
            aria-controls="drive-sort-options"
            onClick={() => setIsSortMenuOpen((isOpen) => !isOpen)}
            className="flex h-10 items-center gap-2 rounded-xl border border-[#e2e5dc] bg-white px-3 text-xs font-medium text-[#70786e] shadow-sm transition hover:border-[#ccd7bd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#83a858]"
          >
            <span>Sort:</span>
            <span className="font-semibold text-[#27352e]">
              {sortOptions.find((option) => option.value === sortOrder)?.label ??
                "Name A–Z"}
            </span>
            <DriveIcon
              name="chevronDown"
              className={`h-3.5 w-3.5 text-[#70786e] transition-transform ${
                isSortMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>
          {isSortMenuOpen && (
            <div
              id="drive-sort-options"
              role="group"
              aria-label="Sort folders and files"
              className="absolute right-0 top-full z-30 mt-2 w-52 origin-top-right rounded-2xl border border-[#e6e8df] bg-white p-1 shadow-[0_16px_40px_-20px_rgba(23,36,31,0.35)]"
            >
              {sortOptions.map((option) => {
                const isSelected = sortOrder === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      onSortChange(option.value);
                      setIsSortMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#83a858] ${
                      isSelected
                        ? "bg-[#f0f3e9] text-[#27352e]"
                        : "text-[#536057] hover:bg-[#f7f8f3]"
                    }`}
                  >
                    <span>
                      <span className="block text-xs font-semibold">
                        {option.label}
                      </span>
                      <span className="mt-0.5 block text-[10px] text-[#8a9087]">
                        {option.description}
                      </span>
                    </span>
                    {isSelected && (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        fill="none"
                        className="h-4 w-4 text-[#536b42]"
                      >
                        <path
                          d="m3.5 8 3 3 6-6"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.7"
                        />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div
          role="group"
          aria-label="View mode"
          className="inline-flex rounded-xl border border-[#e2e5dc] bg-white p-1 shadow-sm"
        >
          {(["grid", "row"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-label={`${mode === "grid" ? "Grid" : "Row"} view`}
              aria-pressed={view === mode}
              title={`${mode === "grid" ? "Grid" : "Row"} view`}
              onClick={() => onViewChange(mode)}
              className={`flex h-8 w-9 items-center justify-center rounded-lg transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#83a858] active:scale-95 ${
                view === mode
                  ? "bg-[#27352e] text-white shadow-sm"
                  : "text-[#70786e] hover:bg-[#f5f6f1]"
              }`}
            >
              <DriveIcon
                name={mode === "grid" ? "grid" : "list"}
                className="h-4 w-4"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
