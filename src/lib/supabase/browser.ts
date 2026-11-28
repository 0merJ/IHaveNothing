"use client";

import { createBrowserClient as createSupabaseBrowserClient } from "@supabase/ssr";
import { requireSupabaseEnvironment } from "@/lib/supabase/env";

export function createBrowserClient() {
  const { url, publishableKey } = requireSupabaseEnvironment();
  return createSupabaseBrowserClient(url, publishableKey);
}
