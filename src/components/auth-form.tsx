"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, signUp } from "@/app/actions/auth";

type AuthFormProps = {
  mode: "login" | "signup";
  configured: boolean;
  notice?: string;
};

const notices: Record<string, string> = {
  confirmation: "That confirmation link could not be completed. Request a new one and try again.",
  configuration: "Supabase is not configured yet. Add the environment variables described in the setup guide.",
};

export function AuthForm({ mode, configured, notice }: AuthFormProps) {
  const isSignup = mode === "signup";
  const action = isSignup ? signUp : signIn;
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <main className="mx-auto flex min-h-[calc(100vh-81px)] w-full max-w-xl flex-col justify-center px-6 py-16">
      <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-[var(--accent)] uppercase">
        {isSignup ? "A wardrobe of your own" : "Welcome back"}
      </p>
      <h1 className="display-font text-5xl tracking-[-0.04em] sm:text-6xl">
        {isSignup ? "Make room for more outfits." : "Good to see you."}
      </h1>
      <p className="mt-4 max-w-md leading-7 text-[var(--muted)]">
        {isSignup
          ? "Create an account to start organising the clothes you already own."
          : "Sign in to return to your personal wardrobe."}
      </p>

      <form action={formAction} className="mt-9 grid gap-5">
        <div className="grid gap-2">
          <label className="text-sm font-medium" htmlFor="email">
            Email
          </label>
          <input
            autoComplete="email"
            className="focus-ring min-h-12 border border-[var(--line)] bg-white/70 px-4 text-base"
            id="email"
            name="email"
            required
            type="email"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium" htmlFor="password">
            Password
          </label>
          <input
            autoComplete={isSignup ? "new-password" : "current-password"}
            className="focus-ring min-h-12 border border-[var(--line)] bg-white/70 px-4 text-base"
            id="password"
            minLength={isSignup ? 8 : undefined}
            name="password"
            required
            type="password"
          />
        </div>

        {notice && notices[notice] ? (
          <p className="text-sm text-[var(--muted)]" role="status">
            {notices[notice]}
          </p>
        ) : null}
        {!configured ? (
          <p className="border-l-2 border-[var(--accent)] pl-3 text-sm leading-6 text-[var(--muted)]" role="status">
            Authentication needs a Supabase project and local environment variables before it can be used.
          </p>
        ) : null}
        {state.error ? (
          <p className="text-sm text-red-800" role="alert">
            {state.error}
          </p>
        ) : null}
        {state.message ? (
          <p className="text-sm text-[var(--accent)]" role="status">
            {state.message}
          </p>
        ) : null}

        <button
          className="focus-ring mt-1 inline-flex min-h-12 items-center justify-center bg-[var(--foreground)] px-6 text-sm font-medium text-white transition-colors hover:bg-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!configured || pending}
          type="submit"
        >
          {pending ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
        </button>
      </form>

      <p className="mt-7 text-sm text-[var(--muted)]">
        {isSignup ? "Already have an account?" : "New to I Have Nothing?"}{" "}
        <Link
          className="focus-ring font-medium text-[var(--foreground)] underline underline-offset-4"
          href={isSignup ? "/login" : "/signup"}
        >
          {isSignup ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </main>
  );
}
