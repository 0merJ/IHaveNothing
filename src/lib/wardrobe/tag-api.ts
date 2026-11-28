import "server-only";

import { NextResponse } from "next/server";
import { getSupabaseEnvironment } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { validateTagName } from "@/lib/wardrobe/tag-validation.mjs";

export type AuthenticatedTagRequest = {
  supabase: Awaited<ReturnType<typeof createClient>>;
  userId: string;
};

export async function getAuthenticatedTagRequest(
  request: Request,
): Promise<AuthenticatedTagRequest | NextResponse> {
  const environment = getSupabaseEnvironment();
  if (!environment) {
    return NextResponse.json(
      { error: "Tag management is not configured on this server." },
      { status: 503 },
    );
  }

  if (request.headers.get("origin") !== new URL(environment.siteUrl).origin) {
    return NextResponse.json({ error: "Request origin not allowed." }, {
      status: 403,
    });
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    if (error) {
      console.error("Tag request could not verify the session:", error.message);
    }
    return NextResponse.json(
      { error: "A valid signed-in session is required." },
      { status: 401 },
    );
  }

  return { supabase, userId: data.user.id };
}

export function isAuthenticatedTagRequest(
  value: AuthenticatedTagRequest | NextResponse,
): value is AuthenticatedTagRequest {
  return !(value instanceof NextResponse);
}

export async function parseTagNameRequest(
  request: Request,
): Promise<{ name: string; error: null } | { name: null; error: string }> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return { name: null, error: "Send the tag name as valid JSON." };
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { name: null, error: "Send the tag name as a JSON object." };
  }

  const validation = validateTagName(
    (body as Record<string, unknown>).name,
  );
  if (!validation.name) {
    return {
      name: null,
      error: validation.error ?? "Enter a tag name.",
    };
  }
  return { name: validation.name, error: null };
}

export function tagMutationErrorResponse(
  action: "create" | "rename",
  error: { code?: string; message: string },
  scope: "clothing" | "outfit" = "clothing",
): NextResponse {
  if (error.code === "23505") {
    return NextResponse.json(
      { error: "You already have a tag with that name." },
      { status: 409 },
    );
  }

  console.error(
    `${scope === "outfit" ? "Outfit" : "Clothing"} tag ${action} failed:`,
    error.code ?? "unknown database error",
  );
  return NextResponse.json(
    { error: `The tag could not be ${action === "create" ? "created" : "renamed"}. Please try again.` },
    { status: 500 },
  );
}
