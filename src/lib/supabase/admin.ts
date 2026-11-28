import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseEnvironment } from "@/lib/supabase/env";
import {
  getAdminClientOptions,
  isSupabaseSecretKey,
} from "@/lib/supabase/admin-key.mjs";

export function createAdminClient() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) {
    throw new Error(
      "SUPABASE_SECRET_KEY is required for server-side wardrobe storage and account deletion.",
    );
  }
  if (!isSupabaseSecretKey(secretKey)) {
    throw new Error(
      "SUPABASE_SECRET_KEY must use the Supabase sb_secret_ key format.",
    );
  }

  const { url } = requireSupabaseEnvironment();

  return createSupabaseClient(
    url,
    secretKey,
    getAdminClientOptions(),
  );
}
