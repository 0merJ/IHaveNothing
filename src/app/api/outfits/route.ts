import { NextResponse } from "next/server";
import {
  getAuthenticatedOutfitRequest,
  isAuthenticatedOutfitRequest,
  outfitMutationErrorResponse,
  parseOutfitPayload,
} from "@/lib/outfits/api";

export async function POST(request: Request) {
  const authenticated = await getAuthenticatedOutfitRequest(request);
  if (!isAuthenticatedOutfitRequest(authenticated)) {
    return authenticated;
  }

  const validation = await parseOutfitPayload(request);
  if (validation.error || !validation.payload) {
    return validation.error;
  }

  const { data, error } = await authenticated.supabase.rpc(
    "create_outfit_with_associations",
    {
      p_name: validation.payload.name,
      p_description: validation.payload.description,
      p_clothing_item_ids: validation.payload.clothingItemIds,
      p_tag_ids: validation.payload.tagIds,
    },
  );
  if (error) {
    return outfitMutationErrorResponse("create", error);
  }
  if (typeof data !== "string") {
    console.error("Outfit creation did not return an ID.");
    return NextResponse.json(
      { error: "The outfit could not be created. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({ id: data }, { status: 201 });
}
