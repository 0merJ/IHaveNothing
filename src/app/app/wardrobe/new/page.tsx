import type { Metadata } from "next";
import { ClothingForm } from "@/features/wardrobe/clothing-form";
import {
  WardrobeLoadError,
  WardrobeSetupState,
} from "@/features/wardrobe/wardrobe-states";
import {
  getWardrobeSetupMessage,
  getWardrobeTags,
} from "@/lib/wardrobe/server";

export const metadata: Metadata = {
  title: "Add clothing",
};

export default async function NewWardrobeItemRoute() {
  const setupMessage = getWardrobeSetupMessage();
  if (setupMessage) {
    return <WardrobeSetupState message={setupMessage} />;
  }
  const tagData = await getWardrobeTags();
  if (tagData.error || !tagData.tags) {
    console.error("Clothing form tags could not load:", tagData.error);
    return <WardrobeLoadError />;
  }
  return <ClothingForm tags={tagData.tags} />;
}
