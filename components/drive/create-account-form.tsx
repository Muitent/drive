"use client";

import { DriveIcon } from "@/components/drive/icon";
import { api } from "@/libs/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function CreateAccountForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const errors = {
    name: name.trim() ? "" : "Enter your name.",
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ? ""
      : "Enter a valid email address.",
    password:
      password.length >= 8 ? "" : "Password must be at least 8 characters.",
    confirmPassword:
      confirmPassword && confirmPassword === password
        ? ""
        : "Passwords must match.",
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    if (Object.values(errors).some(Boolean)) return;

    setError("");
    setIsSubmitting(true);

    try {
      const response = await api<unknown>("/api/register", {
        method: "POST",
        body: JSON.stringify({ name: name.trim(), email, password }),
      });

      if (response.error) {
        setError(response.error);
        return;
      }

      router.push("/login");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to create your account. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8f3] px-4 py-8 text-[#202b25] sm:px-6 lg:px-8">
      <section className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-[#e6e8df] bg-white shadow-[0_24px_80px_-32px_rgba(39,53,46,0.22)] lg:min-h-[680px] lg:grid-cols-[0.92fr_1.08fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#17241f] p-10 text-white lg:flex xl:p-12">
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-36 -left-32 h-96 w-96 rounded-full border border-white/10"
          />
          <Link href="/" className="relative flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#c4f06a] text-[#17241f]">
              <DriveIcon name="cloud" className="h-6 w-6" />
            </span>
            <span className="text-xl font-semibold tracking-tight">Drive</span>
          </Link>

          <div className="relative my-14">
            <p className="mb-5 text-sm font-medium uppercase tracking-[0.2em] text-[#c4f06a]">
              Make space for good work
            </p>
            <h1 className="max-w-sm text-4xl font-semibold leading-[1.15] tracking-tight xl:text-5xl">
              A fresh start for all your files.
            </h1>
            <p className="mt-6 max-w-sm text-base leading-7 text-white/70">
              Create your account and keep the things you care about in one
              thoughtful workspace.
            </p>
          </div>

          <div className="relative flex items-center gap-3 text-sm text-white/65">
            <span aria-hidden="true" className="h-px w-8 bg-[#c4f06a]/60" />
            Your files, all in one place
          </div>
        </aside>

        <div className="flex items-center px-6 py-9 sm:px-12 sm:py-12 lg:px-14 lg:py-14">
          <div className="mx-auto w-full max-w-md">
            <Link href="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#17241f] text-[#c4f06a]">
                <DriveIcon name="cloud" className="h-5 w-5" />
              </span>
              <span className="text-lg font-semibold tracking-tight">Drive</span>
            </Link>

            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-[#65814a]">
              Get started
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-[#202b25] sm:text-[2.1rem]">
              Create your account
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#7b8179]">
              A few details and you&apos;ll be ready to sign in.
            </p>

            <form noValidate onSubmit={handleSubmit}>
              <div className="mt-7 space-y-4">
                <FormField
                  id="name"
                  label="Your name"
                  value={name}
                  onChange={setName}
                  placeholder="Alex Morgan"
                  autoComplete="name"
                  error={submitted ? errors.name : ""}
                />
                <FormField
                  id="email"
                  label="Email address"
                  type="email"
                  value={email}
                  onChange={setEmail}
                  placeholder="you@example.com"
                  autoComplete="email"
                  error={submitted ? errors.email : ""}
                />
                <FormField
                  id="password"
                  label="Password"
                  type="password"
                  value={password}
                  onChange={setPassword}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  error={submitted ? errors.password : ""}
                />
                <FormField
                  id="confirm-password"
                  label="Confirm password"
                  type="password"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  placeholder="Enter your password again"
                  autoComplete="new-password"
                  error={submitted ? errors.confirmPassword : ""}
                />
              </div>

              {error && (
                <p role="alert" className="mt-4 text-sm font-medium text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className="mt-6 flex h-12 w-full items-center justify-center rounded-xl bg-[#17241f] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#27352e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#65814a] disabled:cursor-wait disabled:opacity-70"
              >
                {isSubmitting ? "Creating account..." : "Create account"}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-[#7b8179]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#536b42] hover:text-[#344a31]"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

type FormFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoComplete: string;
  error: string;
  type?: "text" | "email" | "password";
};

function FormField({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  type = "text",
}: FormFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-[#36443b]"
      >
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`h-11 w-full rounded-xl border bg-white px-4 text-sm text-[#202b25] outline-none transition placeholder:text-[#9a9f97] focus:ring-4 ${
          error
            ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
            : "border-[#e2e5dc] focus:border-[#83a858] focus:ring-lime-100"
        }`}
      />
      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}
