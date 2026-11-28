import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClothingForm } from "@/features/wardrobe/clothing-form";
import {
  WardrobeLoadError,
  WardrobeSetupState,
} from "@/features/wardrobe/wardrobe-states";
import {
  getClothingItemDetails,
  getWardrobeSetupMessage,
} from "@/lib/wardrobe/server";

export const metadata: Metadata = {
  title: "Edit clothing",
};

export default async function EditWardrobeItemRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const setupMessage = getWardrobeSetupMessage();
  if (setupMessage) {
    return <WardrobeSetupState message={setupMessage} />;
  }

  let details: Awaited<ReturnType<typeof getClothingItemDetails>>;
  try {
    details = await getClothingItemDetails(id);
  } catch (error) {
    console.error("Wardrobe edit page could not load:", error);
    return <WardrobeLoadError />;
  }
  if (!details.item) {
    notFound();
  }
  return <ClothingForm item={details.item} tags={details.availableTags} />;
}
