"use client";

import { useRouter } from "next/navigation";
import { DriveIcon } from "@/components/drive/icon";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api } from "@/libs/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const errors = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ? ""
      : "Enter a valid email address.",
    password:
      password.length >= 8 ? "" : "Password must be at least 8 characters.",
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    if (Object.values(errors).some(Boolean)) {
      return;
    }

    setError("");
    setIsSubmitting(true);
    const user = { email, password };
    try {
      const response = await api("/api/login", {
        method: "POST",
        body: JSON.stringify(user),
      });
      if (response.error) {
        setError(response.error);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Login Failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f4fb] px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
      <section className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-[0_24px_80px_-32px_rgba(54,39,105,0.28)] lg:min-h-[640px] lg:grid-cols-[0.92fr_1.08fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#17241f] p-10 text-white lg:flex xl:p-12">
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-36 -left-32 h-96 w-96 rounded-full border border-white/10"
          />
          <div className="relative flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#c4f06a] text-[#17241f]">
              <DriveIcon name="cloud" className="h-6 w-6" />
            </span>
            <span className="text-xl font-semibold tracking-tight">Drive</span>
          </div>

          <div className="relative my-14">
            <p className="mb-5 text-sm font-medium uppercase tracking-[0.2em] text-[#c4f06a]">
              Good to have you back
            </p>
            <h1 className="max-w-sm text-4xl font-semibold leading-[1.15] tracking-tight xl:text-5xl">
              Pick up right where you left off.
            </h1>
            <p className="mt-6 max-w-sm text-base leading-7 text-white/70">
              Your files, projects, and people are ready when you are.
            </p>
          </div>

          <div className="relative flex items-center gap-3 text-sm text-white/65">
            <span aria-hidden="true" className="h-px w-8 bg-[#c4f06a]/60" />A
            calmer way to get things done
          </div>
        </aside>

        <div className="flex items-center px-6 py-9 sm:px-12 sm:py-12 lg:px-14 lg:py-14">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-10 flex items-center gap-2.5 lg:hidden">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#17241f] text-[#c4f06a]">
                <DriveIcon name="cloud" className="h-5 w-5" />
              </span>
              <span className="text-lg font-semibold tracking-tight">
                Drive
              </span>
            </div>

            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-[#65814a]">
              Welcome back
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.1rem]">
              Sign in to Drive
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              Enter your details to access your account.
            </p>
            <form noValidate onSubmit={handleSubmit}>
              <div className="mt-8 space-y-5">
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Email address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={submitted && Boolean(errors.email)}
                    aria-describedby={
                      submitted && errors.email ? "email-error" : undefined
                    }
                    className={`h-12 w-full rounded-xl border bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
                      submitted && errors.email
                        ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
                        : "border-slate-200 focus:border-[#83a858] focus:ring-lime-100"
                    }`}
                  />
                  {submitted && errors.email && (
                    <p
                      id="email-error"
                      role="alert"
                      className="mt-2 text-xs font-medium text-rose-600"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between gap-4">
                    <label
                      htmlFor="password"
                      className="block text-sm font-medium text-slate-700"
                    >
                      Password
                    </label>
                    <span className="text-sm font-medium text-[#65814a]">
                      Forgot password?
                    </span>
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    minLength={8}
                    aria-invalid={submitted && Boolean(errors.password)}
                    aria-describedby={
                      submitted && errors.password
                        ? "password-error"
                        : "password-hint"
                    }
                    className={`h-12 w-full rounded-xl border bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
                      submitted && errors.password
                        ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
                        : "border-slate-200 focus:border-[#83a858] focus:ring-lime-100"
                    }`}
                  />
                  {submitted && errors.password ? (
                    <p
                      id="password-error"
                      role="alert"
                      className="mt-2 text-xs font-medium text-rose-600"
                    >
                      {errors.password}
                    </p>
                  ) : (
                    <p
                      id="password-hint"
                      className="mt-2 text-xs text-slate-400"
                    >
                      Use 8 or more characters.
                    </p>
                  )}
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="mt-4 text-sm font-medium text-rose-600"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className="mt-7 flex h-12 w-full items-center justify-center rounded-xl bg-[#17241f] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#27352e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#65814a]"
              >
                {isSubmitting ? (
                  <>
                    <svg
                      aria-hidden="true"
                      className="mr-2 h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 0 1 4 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Signing in...
                  </>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>

            <div className="mt-8 text-center text-sm text-slate-500">
              New to Drive?{" "}
              <Link
                href="/"
                className="font-semibold text-[#65814a] hover:text-[#455c34]"
              >
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
