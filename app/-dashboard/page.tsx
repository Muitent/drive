"use client";

import { DashboardContent } from "@/components/drive/dashboard-content";
import { Sidebar } from "@/components/drive/sidebar";
import { SessionAccessMessage } from "@/components/drive/session-access-message";
import { TopBar } from "@/components/drive/top-bar";
import { ProfileProvider } from "@/components/contexts/profile-context";
import {
  api,
  getAuthorizationIssue,
  type AuthorizationIssue,
} from "@/libs/api";
import { useEffect, useState } from "react";

type Session =
  | { authenticated: false; userId?: string }
  | { authenticated: true; userId: string };

function isSession(data: unknown): data is Session {
  return (
    typeof data === "object" &&
    data !== null &&
    "authenticated" in data &&
    typeof data.authenticated === "boolean" &&
    (data.authenticated === false ||
      ("userId" in data && typeof data.userId === "string"))
  );
}

export default function DashboardPage() {
  const [loading, setLoading] = useState<boolean>(true);
  const [session, setSession] = useState<Session | null>(null);
  const [sessionError, setSessionError] = useState<string>("");
  const [authorizationIssue, setAuthorizationIssue] =
    useState<AuthorizationIssue | null>(null);

  useEffect(() => {
    async function checkSession() {
      const response = await api<unknown>("/api/me", { method: "GET" });
      if (response.error) {
        setAuthorizationIssue(getAuthorizationIssue(response));
        setSessionError(response.error);
      } else if (!isSession(response.data)) {
        setSessionError("The server returned an unexpected session response.");
      } else if (!response.data.authenticated) {
        setAuthorizationIssue("session-expired");
        setSessionError("Your session could not be verified. Please sign in.");
      } else {
        setSession(response.data);
        setAuthorizationIssue(null);
        setSessionError("");
      }
      setLoading(false);
    }

    void checkSession().catch((error: unknown) => {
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
      <p role="status" className="flex min-h-dvh items-center justify-center">
        Checking your session...
      </p>
    );
  }

  if (!session || !session.authenticated || !session.userId) {
    if (authorizationIssue) {
      return <SessionAccessMessage issue={authorizationIssue} />;
    }

    return (
      <main className="min-h-screen bg-[#f7f8f3] px-5 py-12 text-[#202b25]">
        <section className="mx-auto max-w-lg rounded-2xl border border-[#e6e8df] bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold">
            Could not verify your session
          </h1>
          <p role="alert" className="mt-3 text-sm text-[#7b8179]">
            {sessionError}
          </p>
          <a
            href="/login"
            className="mt-6 inline-flex rounded-full bg-[#27352e] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#17241f]"
          >
            Go to login
          </a>
        </section>
      </main>
    );
  }

  return (
    <ProfileProvider>
      <main className="min-h-screen bg-[#f7f8f3] text-[#202b25]">
        <div className="flex min-h-screen">
          <Sidebar />
          <section className="min-w-0 flex-1 pb-[calc(4rem+env(safe-area-inset-bottom))] sm:pb-0">
            <TopBar />
            <DashboardContent />
          </section>
        </div>
      </main>
    </ProfileProvider>
  );
}
