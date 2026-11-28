import "server-only";

import { NextResponse } from "next/server";
import { getSupabaseEnvironment } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { validateOutfitPayload } from "@/lib/outfits/validation.mjs";

const maximumPayloadBytes = 64 * 1024;

export type AuthenticatedOutfitRequest = {
  supabase: Awaited<ReturnType<typeof createClient>>;
  userId: string;
};

export async function getAuthenticatedOutfitRequest(
  request: Request,
): Promise<AuthenticatedOutfitRequest | NextResponse> {
  const environment = getSupabaseEnvironment();
  if (!environment) {
    return NextResponse.json(
      { error: "Outfit management is not configured on this server." },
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
      console.error("Outfit request could not verify the session:", error.message);
    }
    return NextResponse.json(
      { error: "A valid signed-in session is required." },
      { status: 401 },
    );
  }

  return { supabase, userId: data.user.id };
}

export async function getAuthenticatedOutfitReadRequest(): Promise<
  AuthenticatedOutfitRequest | NextResponse
> {
  if (!getSupabaseEnvironment()) {
    return NextResponse.json(
      { error: "Outfit management is not configured on this server." },
      { status: 503 },
    );
  }
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    if (error) {
      console.error("Outfit request could not verify the session:", error.message);
    }
    return NextResponse.json(
      { error: "A valid signed-in session is required." },
      { status: 401 },
    );
  }
  return { supabase, userId: data.user.id };
}

export function isAuthenticatedOutfitRequest(
  value: AuthenticatedOutfitRequest | NextResponse,
): value is AuthenticatedOutfitRequest {
  return !(value instanceof NextResponse);
}

export async function parseOutfitPayload(
  request: Request,
): Promise<
  | { payload: NonNullable<ReturnType<typeof validateOutfitPayload>["payload"]>; error: null }
  | { payload: null; error: NextResponse }
> {
  if (
    request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !==
    "application/json"
  ) {
    return {
      payload: null,
      error: NextResponse.json(
        { error: "Send outfit details as JSON." },
        { status: 400 },
      ),
    };
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maximumPayloadBytes) {
    return {
      payload: null,
      error: NextResponse.json(
        { error: "Outfit details are too large." },
        { status: 413 },
      ),
    };
  }

  const reader = request.body?.getReader();
  if (!reader) {
    return {
      payload: null,
      error: NextResponse.json(
        { error: "Outfit details are required." },
        { status: 400 },
      ),
    };
  }

  const decoder = new TextDecoder();
  let body = "";
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      totalBytes += value.byteLength;
      if (totalBytes > maximumPayloadBytes) {
        await reader.cancel();
        return {
          payload: null,
          error: NextResponse.json(
            { error: "Outfit details are too large." },
            { status: 413 },
          ),
        };
      }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
  } catch {
    return {
      payload: null,
      error: NextResponse.json(
        { error: "Outfit details could not be read." },
        { status: 400 },
      ),
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    return {
      payload: null,
      error: NextResponse.json(
        { error: "Send outfit details as valid JSON." },
        { status: 400 },
      ),
    };
  }

  const validation = validateOutfitPayload(parsed);
  if (validation.error || !validation.payload) {
    return {
      payload: null,
      error: NextResponse.json(
        { error: validation.error ?? "Outfit details are invalid." },
        { status: 400 },
      ),
    };
  }

  return { payload: validation.payload, error: null };
}

export function outfitMutationErrorResponse(
  action: "create" | "update" | "delete",
  error: { code?: string },
): NextResponse {
  if (error.code === "P0002") {
    return NextResponse.json({ error: "Outfit not found." }, { status: 404 });
  }
  if (error.code === "22023" || error.code === "23503" || error.code === "23505") {
    return NextResponse.json(
      { error: "The selected outfit details are invalid or no longer available." },
      { status: 400 },
    );
  }
  console.error(
    `Outfit ${action} failed:`,
    error.code ?? "unknown database error",
  );
  const pastTense = {
    create: "created",
    update: "updated",
    delete: "deleted",
  }[action];
  return NextResponse.json(
    { error: `The outfit could not be ${pastTense}. Please try again.` },
    { status: 500 },
  );
}
