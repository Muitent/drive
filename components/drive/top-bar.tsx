"use client";

import { DriveIcon } from "@/components/drive/icon";
import { useProfile } from "@/components/contexts/profile-context";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function TopBar() {
  const pathname = usePathname();
  const isProfilePage = pathname === "/profile";
  const { profile } = useProfile();
  const profileLabel = profile?.email || profile?.name || "Profile";
  const avatarLabel = profileLabel.slice(0, 1).toUpperCase();

  return (
    <header className="flex h-[72px] items-center justify-between gap-4 border-b border-[#e6e8df] bg-[#fbfbf8] px-5 sm:px-8">
      <div className="flex items-center gap-2 text-sm">
        <span className="hidden text-slate-400 sm:inline">Workspace</span>
        <span aria-hidden="true" className="hidden text-slate-300 sm:inline">
          /
        </span>
        <span className="font-medium text-[#27352e]">
          {isProfilePage ? "Account" : profile?.name || "My Drive"}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        <button
          type="button"
          aria-label="Notifications"
          className="relative hidden h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-[#eff1e9] sm:flex"
        >
          <DriveIcon name="bell" />
        </button>
        <Link
          href={isProfilePage ? "/dashboard" : "/profile"}
          aria-label={isProfilePage ? "Go to dashboard" : "View your profile"}
          className="flex items-center gap-2.5 rounded-full border border-[#e6e8df] bg-white py-1 pl-1 pr-3 transition hover:border-[#c4f06a]"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#dce9cf] text-xs font-bold text-[#344a31]">
            {avatarLabel}
          </div>
          <div className="hidden leading-tight sm:block">
            <p className="text-xs font-semibold text-[#27352e]">
              {profileLabel}
            </p>
          </div>
          <DriveIcon
            name="chevronDown"
            className="hidden h-3.5 w-3.5 text-slate-400 sm:block"
          />
        </Link>
      </div>
    </header>
  );
}
