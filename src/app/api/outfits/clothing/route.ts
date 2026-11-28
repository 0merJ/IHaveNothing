import { NextResponse } from "next/server";
import {
  getAuthenticatedOutfitReadRequest,
  isAuthenticatedOutfitRequest,
} from "@/lib/outfits/api";
import { searchOutfitClothingOptions } from "@/lib/outfits/server";
import {
  clothingCategories,
  type ClothingCategory,
} from "@/lib/wardrobe/types";

export async function GET(request: Request) {
  const authenticated = await getAuthenticatedOutfitReadRequest();
  if (!isAuthenticatedOutfitRequest(authenticated)) {
    return authenticated;
  }

  const params = new URL(request.url).searchParams;
  const query = params.get("q")?.trim() ?? "";
  const category = params.get("category") ?? "";
  const offsetText = params.get("offset") ?? "0";
  if (query.length > 100) {
    return NextResponse.json(
      { error: "Search text must be 100 characters or fewer." },
      { status: 400 },
    );
  }
  if (
    category &&
    !clothingCategories.includes(category as ClothingCategory)
  ) {
    return NextResponse.json(
      { error: "Clothing category is invalid." },
      { status: 400 },
    );
  }
  if (!/^(0|[1-9]\d*)$/.test(offsetText)) {
    return NextResponse.json(
      { error: "Clothing page selection is invalid." },
      { status: 400 },
    );
  }
  const offset = Number(offsetText);
  if (!Number.isSafeInteger(offset) || offset > 100000) {
    return NextResponse.json(
      { error: "Clothing page selection is invalid." },
      { status: 400 },
    );
  }

  try {
    const result = await searchOutfitClothingOptions(authenticated.supabase, {
      query,
      category,
      offset,
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error("Outfit clothing options could not load:", error);
    return NextResponse.json(
      { error: "Wardrobe items could not be loaded. Please try again." },
      { status: 500 },
    );
  }
}
