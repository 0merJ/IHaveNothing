import type { Metadata } from "next";
import { ItemDetailPage } from "@/features/wardrobe/item-detail-page";
import {
  WardrobeItemNotFound,
  WardrobeLoadError,
  WardrobeSetupState,
} from "@/features/wardrobe/wardrobe-states";
import {
  getClothingItemDetails,
  getWardrobeSetupMessage,
} from "@/lib/wardrobe/server";

export const metadata: Metadata = {
  title: "Clothing item",
};

export default async function WardrobeItemRoute({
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
    console.error("Wardrobe item page could not load:", error);
    return <WardrobeLoadError />;
  }

  if (!details.item) {
    return <WardrobeItemNotFound />;
  }
  return (
    <ItemDetailPage
      item={details.item}
      relatedOutfits={details.relatedOutfits}
    />
  );
}
