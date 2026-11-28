import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions/auth";

export const metadata: Metadata = {
  title: "Your workspace",
};

export const dynamic = "force-dynamic";

export default async function AppPage() {
  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
        <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-[var(--accent)] uppercase">
          Setup required
        </p>
        <h1 className="display-font text-5xl tracking-[-0.04em]">
          Connect your Supabase project.
        </h1>
        <p className="mt-5 max-w-xl leading-7 text-[var(--muted)]">
          Add the Supabase URL, publishable key, and site URL to{" "}
          <code className="text-sm">.env.local</code>, then restart the
          development server. See the project README for setup steps.
        </p>
      </main>
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    throw error;
  }
  if (!data.user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-6 py-8 md:px-12">
      <header className="flex items-center justify-between border-b border-[var(--line)] pb-5">
        <Link className="focus-ring text-xs font-semibold tracking-[0.18em]" href="/">
          I HAVE NOTHING
        </Link>
        <form action={signOut}>
          <button className="focus-ring text-sm text-[var(--muted)] underline underline-offset-4 hover:text-[var(--foreground)]">
            Sign out
          </button>
        </form>
      </header>
      <section className="flex flex-1 flex-col justify-center py-16">
        <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-[var(--accent)] uppercase">
          Your workspace
        </p>
        <h1 className="display-font text-5xl tracking-[-0.04em] sm:text-6xl">
          Welcome back.
        </h1>
        <p className="mt-5 max-w-xl leading-7 text-[var(--muted)]">
          You’re signed in as {data.user.email}. Your wardrobe workspace will
          take shape in the next development phase.
        </p>
      </section>
    </main>
  );
}
