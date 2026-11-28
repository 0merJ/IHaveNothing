"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application route error:", error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
      <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-[var(--accent)] uppercase">
        Something went wrong
      </p>
      <h1 className="display-font text-5xl tracking-[-0.04em]">
        This page couldn’t load.
      </h1>
      <p className="mt-5 max-w-xl leading-7 text-[var(--muted)]">
        Please try again. If the problem continues, check the development server
        logs
        {error.digest ? ` (reference ${error.digest})` : ""}.
      </p>
      <button
        className="focus-ring mt-8 min-h-12 w-fit bg-[var(--foreground)] px-6 text-sm font-medium text-white hover:bg-[var(--accent)]"
        onClick={reset}
        type="button"
      >
        Try again
      </button>
    </main>
  );
}
