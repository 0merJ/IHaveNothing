import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { MockPreviewProvider } from "@/features/mock-preview-context";
import { getSupabaseEnvironment } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function SetupRequired() {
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

export default async function AppLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const environment = getSupabaseEnvironment();

  if (!environment && process.env.NODE_ENV !== "development") {
    return <SetupRequired />;
  }

  let email: string | null = null;
  if (environment) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();

    if (error) {
      throw error;
    }
    if (!data.user) {
      redirect("/login");
    }
    email = data.user.email ?? null;
  }

  return (
    <MockPreviewProvider>
      <AppShell email={email} previewMode={!environment}>
        {children}
      </AppShell>
    </MockPreviewProvider>
  );
}
