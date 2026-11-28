import { NextResponse } from "next/server";
import {
  getAuthenticatedTagRequest,
  isAuthenticatedTagRequest,
  parseTagNameRequest,
  tagMutationErrorResponse,
} from "@/lib/wardrobe/tag-api";

export async function POST(request: Request) {
  const authenticated = await getAuthenticatedTagRequest(request);
  if (!isAuthenticatedTagRequest(authenticated)) {
    return authenticated;
  }

  const validation = await parseTagNameRequest(request);
  if (validation.error || !validation.name) {
    return NextResponse.json(
      { error: validation.error ?? "Enter a tag name." },
      { status: 400 },
    );
  }

  const { data, error } = await authenticated.supabase
    .from("tags")
    .insert({
      user_id: authenticated.userId,
      scope: "outfit",
      name: validation.name,
    })
    .select("id, name")
    .single();

  if (error) {
    return tagMutationErrorResponse("create", error, "outfit");
  }

  return NextResponse.json({ tag: data }, { status: 201 });
}
