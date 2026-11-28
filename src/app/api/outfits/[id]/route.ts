import { NextResponse } from "next/server";
import {
  getAuthenticatedOutfitRequest,
  isAuthenticatedOutfitRequest,
  outfitMutationErrorResponse,
  parseOutfitPayload,
} from "@/lib/outfits/api";
import { isValidOutfitId } from "@/lib/outfits/validation.mjs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const authenticated = await getAuthenticatedOutfitRequest(request);
  if (!isAuthenticatedOutfitRequest(authenticated)) {
    return authenticated;
  }
  const { id } = await context.params;
  if (!isValidOutfitId(id)) {
    return NextResponse.json({ error: "Outfit not found." }, { status: 404 });
  }
  const validation = await parseOutfitPayload(request);
  if (validation.error || !validation.payload) {
    return validation.error;
  }

  const { error } = await authenticated.supabase.rpc(
    "update_outfit_with_associations",
    {
      p_outfit_id: id,
      p_name: validation.payload.name,
      p_description: validation.payload.description,
      p_clothing_item_ids: validation.payload.clothingItemIds,
      p_tag_ids: validation.payload.tagIds,
    },
  );
  if (error) {
    return outfitMutationErrorResponse("update", error);
  }

  return NextResponse.json({ id });
}

export async function DELETE(request: Request, context: RouteContext) {
  const authenticated = await getAuthenticatedOutfitRequest(request);
  if (!isAuthenticatedOutfitRequest(authenticated)) {
    return authenticated;
  }
  const { id } = await context.params;
  if (!isValidOutfitId(id)) {
    return NextResponse.json({ error: "Outfit not found." }, { status: 404 });
  }

  const { data, error } = await authenticated.supabase
    .from("outfits")
    .delete()
    .eq("user_id", authenticated.userId)
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return outfitMutationErrorResponse("delete", error);
  }
  if (!data) {
    return NextResponse.json({ error: "Outfit not found." }, { status: 404 });
  }

  return NextResponse.json({ id: data.id });
}
