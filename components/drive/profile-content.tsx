"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DriveIcon } from "@/components/drive/icon";
import { SessionAccessMessage } from "@/components/drive/session-access-message";
import {
  api,
  getAuthorizationIssue,
  type AuthorizationIssue,
} from "@/libs/api";

type Profile = {
  authenticated: boolean;
  userId: string;
  name?: string;
  email?: string;
};

function isProfile(data: unknown): data is Profile {
  return (
    typeof data === "object" &&
    data !== null &&
    "authenticated" in data &&
    typeof data.authenticated === "boolean" &&
    "userId" in data &&
    typeof data.userId === "string" &&
    (!("name" in data) || typeof data.name === "string") &&
    (!("email" in data) || typeof data.email === "string")
  );
}

export function ProfileContent() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");
  const [authorizationIssue, setAuthorizationIssue] =
    useState<AuthorizationIssue | null>(null);

  useEffect(() => {
    async function loadProfile() {
      const response = await api<unknown>("/api/me", { method: "GET" });
      const profileData = response.data;

      if (response.error) {
        setAuthorizationIssue(getAuthorizationIssue(response));
        setSessionError(response.error);
      } else if (!isProfile(profileData)) {
        setSessionError("Your session could not be verified. Please sign in.");
      } else if (!profileData.authenticated) {
        setAuthorizationIssue("session-expired");
        setSessionError("Your session could not be verified. Please sign in.");
      } else {
        setProfile(profileData);
      }
      setLoading(false);
    }

    void loadProfile().catch((error: unknown) => {
      setSessionError(
        error instanceof Error
          ? error.message
          : "Unable to verify your session. Please try again.",
      );
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div
        role="status"
        className="flex min-h-[50vh] items-center justify-center text-sm text-slate-500"
      >
        Loading your profile...
      </div>
    );
  }

  if (!profile) {
    if (authorizationIssue) {
      return <SessionAccessMessage issue={authorizationIssue} />;
    }

    return (
      <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
        <section className="rounded-2xl border border-[#e6e8df] bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold text-slate-950">
            Could not verify your session
          </h1>
          <p role="alert" className="mt-3 text-sm text-[#7b8179]">
            {sessionError}
          </p>
          <Link
            href="/login"
            className="mt-6 inline-flex rounded-full bg-[#27352e] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#17241f]"
          >
            Go to login
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#65814a]">
          ACCOUNT
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#202b25]">
          Your profile
        </h1>
        <p className="mt-2 text-sm text-[#7b8179]">
          Review the information associated with your Drive account.
        </p>
      </div>

      <section
        aria-labelledby="profile-details-heading"
        className="overflow-hidden rounded-2xl border border-[#e6e8df] bg-white shadow-sm"
      >
        <div className="flex items-center gap-4 border-b border-[#edf0e8] px-6 py-6 sm:px-8">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#e8efd9] text-lg font-semibold text-[#536b42]">
            <DriveIcon name="user" className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h2
              id="profile-details-heading"
              className="text-lg font-semibold text-[#27352e]"
            >
              {profile.name || "Account details"}
            </h2>
            {profile.email && (
              <p className="mt-1 truncate text-sm text-[#7b8179]">
                {profile.email}
              </p>
            )}
          </div>
        </div>

        <dl className="divide-y divide-[#edf0e8] px-6 sm:px-8">
          {profile.name && (
            <div className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-4">
              <dt className="text-sm text-[#7b8179]">Name</dt>
              <dd className="break-words text-sm font-medium text-[#27352e]">
                {profile.name}
              </dd>
            </div>
          )}
          {profile.email && (
            <div className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-4">
              <dt className="text-sm text-[#7b8179]">Email address</dt>
              <dd className="break-words text-sm font-medium text-[#27352e]">
                {profile.email}
              </dd>
            </div>
          )}
          <div className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr] sm:gap-4">
            <dt className="text-sm text-[#7b8179]">Account ID</dt>
            <dd className="break-all font-mono text-sm text-[#536057]">
              {profile.userId}
            </dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
