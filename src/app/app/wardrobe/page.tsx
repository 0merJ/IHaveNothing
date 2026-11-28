import type { Metadata } from "next";
import { WardrobePage } from "@/features/wardrobe/wardrobe-page";
import {
  WardrobeLoadError,
  WardrobeSetupState,
} from "@/features/wardrobe/wardrobe-states";
import {
  getWardrobeItems,
  getWardrobeSetupMessage,
} from "@/lib/wardrobe/server";
import type { ClothingView } from "@/lib/wardrobe/types";

export const metadata: Metadata = {
  title: "My Wardrobe",
};

export default async function WardrobeRoute() {
  const setupMessage = getWardrobeSetupMessage();
  if (setupMessage) {
    return <WardrobeSetupState message={setupMessage} />;
  }

  let items: ClothingView[];
  try {
    items = await getWardrobeItems();
  } catch (error) {
    console.error("Wardrobe page could not load:", error);
    return <WardrobeLoadError />;
  }
  return <WardrobePage items={items} />;
}
