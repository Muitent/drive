import { DriveIcon } from "@/components/drive/icon";
import type { AuthorizationIssue } from "@/libs/api";
import Link from "next/link";

type SessionAccessMessageProps = {
  issue: AuthorizationIssue;
};

const messages: Record<
  AuthorizationIssue,
  { title: string; description: string; action: string }
> = {
  "session-expired": {
    title: "Your session has expired",
    description: "For your security, sign in again to continue to your Drive.",
    action: "Sign in again",
  },
  "not-authorized": {
    title: "You are not authorized",
    description:
      "This account does not have permission to access this page. Sign in with an authorized account or contact your administrator.",
    action: "Go to sign in",
  },
};

export function SessionAccessMessage({
  issue,
}: SessionAccessMessageProps) {
  const message = messages[issue];

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#f7f8f3] px-5 py-12 text-[#202b25]">
      <section className="w-full max-w-lg rounded-3xl border border-[#e6e8df] bg-white p-8 text-center shadow-[0_24px_80px_-40px_rgba(39,53,46,0.28)] sm:p-10">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8efd9] text-[#536b42]">
          <DriveIcon name="cloud" className="h-7 w-7" />
        </span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-[#65814a]">
          Drive security
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          {message.title}
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#7b8179]">
          {message.description}
        </p>
        <Link
          href="/login"
          className="mt-7 inline-flex min-h-11 items-center justify-center rounded-full bg-[#27352e] px-6 text-sm font-semibold text-white transition hover:bg-[#17241f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#65814a]"
        >
          {message.action}
        </Link>
      </section>
    </main>
  );
}
