import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnvironment } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const environment = getSupabaseEnvironment();

  if (!code) {
    return NextResponse.redirect(
      new URL("/login?notice=confirmation", request.url),
    );
  }

  if (!environment) {
    return NextResponse.redirect(
      new URL("/login?notice=configuration", request.url),
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("Supabase auth callback failed:", error.message);
    return NextResponse.redirect(
      new URL("/login?notice=confirmation", environment.siteUrl),
    );
  }

  return NextResponse.redirect(new URL("/app", environment.siteUrl));
}
