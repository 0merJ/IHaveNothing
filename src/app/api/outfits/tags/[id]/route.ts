import { NextResponse } from "next/server";
import {
  getAuthenticatedTagRequest,
  isAuthenticatedTagRequest,
  parseTagNameRequest,
  tagMutationErrorResponse,
} from "@/lib/wardrobe/tag-api";
import { isValidTagId } from "@/lib/wardrobe/tag-validation.mjs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const authenticated = await getAuthenticatedTagRequest(request);
  if (!isAuthenticatedTagRequest(authenticated)) {
    return authenticated;
  }

  const { id } = await context.params;
  if (!isValidTagId(id)) {
    return NextResponse.json({ error: "Tag not found." }, { status: 404 });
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
    .update({ name: validation.name })
    .eq("user_id", authenticated.userId)
    .eq("scope", "outfit")
    .eq("id", id)
    .select("id, name")
    .maybeSingle();

  if (error) {
    return tagMutationErrorResponse("rename", error, "outfit");
  }
  if (!data) {
    return NextResponse.json({ error: "Tag not found." }, { status: 404 });
  }

  return NextResponse.json({ tag: data });
}

export async function DELETE(request: Request, context: RouteContext) {
  const authenticated = await getAuthenticatedTagRequest(request);
  if (!isAuthenticatedTagRequest(authenticated)) {
    return authenticated;
  }

  const { id } = await context.params;
  if (!isValidTagId(id)) {
    return NextResponse.json({ error: "Tag not found." }, { status: 404 });
  }

  const { data, error } = await authenticated.supabase
    .from("tags")
    .delete()
    .eq("user_id", authenticated.userId)
    .eq("scope", "outfit")
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error(
      "Outfit tag deletion failed:",
      error.code ?? "unknown database error",
    );
    return NextResponse.json(
      { error: "The tag could not be deleted. Please try again." },
      { status: 500 },
    );
  }
  if (!data) {
    return NextResponse.json({ error: "Tag not found." }, { status: 404 });
  }

  return NextResponse.json({ id: data.id });
}
