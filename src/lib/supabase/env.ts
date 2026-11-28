export type SupabaseEnvironment = {
  url: string;
  publishableKey: string;
  siteUrl: string;
};

export function getSupabaseEnvironment(): SupabaseEnvironment | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (!url || !publishableKey || !siteUrl) {
    return null;
  }

  try {
    new URL(url);
    new URL(siteUrl);
  } catch {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SITE_URL must be valid URLs.",
    );
  }

  return { url, publishableKey, siteUrl };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnvironment() !== null;
}

export function requireSupabaseEnvironment(): SupabaseEnvironment {
  const environment = getSupabaseEnvironment();

  if (!environment) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, and NEXT_PUBLIC_SITE_URL.",
    );
  }

  return environment;
}
