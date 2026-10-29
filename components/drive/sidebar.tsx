"use client";

import { DriveIcon, type DriveIconName } from "@/components/drive/icon";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const navigation: { href: string; label: string; icon: DriveIconName }[] = [
  { href: "/dashboard", label: "My Drive", icon: "grid" },
  { href: "/profile", label: "Account", icon: "user" },
];

export function Sidebar() {
  const pathname = usePathname();
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <aside
      className={`fixed inset-x-0 bottom-0 z-30 flex h-[calc(4rem+env(safe-area-inset-bottom))] w-full items-center border-t border-white/10 bg-[#17241f] px-3 pb-[env(safe-area-inset-bottom)] text-white sm:sticky sm:top-0 sm:h-screen sm:shrink-0 sm:flex-col sm:items-stretch sm:border-t-0 sm:px-2.5 sm:py-5 ${
        isExpanded ? "sm:w-[248px] sm:px-4" : "sm:w-[72px]"
      }`}
    >
      <div
        className={`mb-6 hidden items-center justify-center gap-2 sm:flex sm:flex-col ${
          isExpanded ? "lg:flex-row lg:justify-between" : "lg:flex-col"
        }`}
      >
        <Link
          href="/dashboard"
          className="flex items-center justify-center gap-3 rounded-xl lg:justify-start lg:px-2"
          aria-label="Drive home"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#c4f06a] text-[#17241f]">
            <DriveIcon name="cloud" className="h-6 w-6" />
          </span>
          {isExpanded && (
            <span className="hidden text-lg font-semibold tracking-tight text-white lg:inline">
              Drive<span className="text-[#c4f06a]">.</span>
            </span>
          )}
        </Link>
        <button
          type="button"
          aria-label={isExpanded ? "Minimize sidebar" : "Maximize sidebar"}
          aria-expanded={isExpanded}
          title={isExpanded ? "Minimize sidebar" : "Maximize sidebar"}
          onClick={() => setIsExpanded((expanded) => !expanded)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c4f06a]"
        >
          <DriveIcon
            name={isExpanded ? "minimize" : "maximize"}
            className="h-[18px] w-[18px]"
          />
        </button>
      </div>

      {isExpanded && (
        <p className="mb-3 hidden px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40 sm:block">
          Library
        </p>
      )}
      <nav
        aria-label="Main navigation"
        className="flex w-full items-center justify-around gap-1 sm:flex-col sm:justify-start lg:items-stretch"
      >
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-11 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 text-[11px] font-medium transition sm:flex-none sm:flex-row sm:gap-3 sm:px-3 sm:text-sm ${
                isActive
                  ? "bg-[#c4f06a] text-[#17241f]"
                  : "text-white/60 hover:bg-white/10 hover:text-white"
              }`}
              title={item.label}
            >
              <DriveIcon name={item.icon} className="h-[18px] w-[18px]" />
              <span className={isExpanded ? "sm:inline" : "sm:hidden"}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden border-t border-white/10 pt-5 sm:block">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#c4f06a] ${
            isExpanded ? "sm:mx-0" : "sm:mx-auto"
          }`}
        >
          <DriveIcon name="user" className="h-[18px] w-[18px]" />
        </div>
        {isExpanded && (
          <p className="mt-3 hidden text-xs font-medium text-white/80 sm:block">
            Your personal space
          </p>
        )}
      </div>
    </aside>
  );
}
