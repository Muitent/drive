"use client";

import { DriveIcon, type DriveIconName } from "@/components/drive/icon";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation: { href: string; label: string; icon: DriveIconName }[] = [
  { href: "/dashboard", label: "My Drive", icon: "grid" },
  { href: "/profile", label: "Account", icon: "user" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-[72px] shrink-0 flex-col bg-[#17241f] px-2.5 py-5 text-white sm:w-[248px] sm:px-4">
      <Link
        href="/dashboard"
        className="mb-10 flex items-center justify-center gap-3 rounded-xl sm:justify-start sm:px-2"
        aria-label="Drive home"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#c4f06a] text-[#17241f]">
          <DriveIcon name="cloud" className="h-6 w-6" />
        </span>
        <span className="hidden text-lg font-semibold tracking-tight text-white sm:inline">
          Drive<span className="text-[#c4f06a]">.</span>
        </span>
      </Link>

      <p className="mb-3 hidden px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40 sm:block">
        Library
      </p>
      <nav aria-label="Main navigation" className="space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-11 items-center justify-center gap-3 rounded-xl px-3 text-sm font-medium transition sm:justify-start ${
                isActive
                  ? "bg-[#c4f06a] text-[#17241f]"
                  : "text-white/60 hover:bg-white/10 hover:text-white"
              }`}
              title={item.label}
            >
              <DriveIcon name={item.icon} className="h-[18px] w-[18px]" />
              <span className="hidden sm:inline">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-white/10 pt-5">
        <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#c4f06a] sm:mx-0">
          <DriveIcon name="user" className="h-[18px] w-[18px]" />
        </div>
        <p className="mt-3 hidden text-xs font-medium text-white/80 sm:block">
          Your personal space
        </p>
      </div>
    </aside>
  );
}
