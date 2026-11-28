import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseEnvironment } from "@/lib/supabase/env";
import { getJwtRoleClaim } from "@/lib/supabase/admin-key.mjs";

export function createAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required for server-side wardrobe storage and account deletion.",
    );
  }
  if (getJwtRoleClaim(serviceRoleKey) !== "service_role") {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY must be a legacy JWT with the service_role claim. Do not use a publishable/anon key or a non-JWT sb_secret key with this admin client.",
    );
  }

  const { url } = requireSupabaseEnvironment();

  return createSupabaseClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
