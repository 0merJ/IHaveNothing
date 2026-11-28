import type { Metadata } from "next";
import { WardrobePage } from "@/features/wardrobe/wardrobe-page";
import {
  WardrobeLoadError,
  WardrobeSetupState,
} from "@/features/wardrobe/wardrobe-states";
import {
  getWardrobePageData,
  getWardrobeSetupMessage,
} from "@/lib/wardrobe/server";

export const metadata: Metadata = {
  title: "My Wardrobe",
};

export default async function WardrobeRoute() {
  const setupMessage = getWardrobeSetupMessage();
  if (setupMessage) {
    return <WardrobeSetupState message={setupMessage} />;
  }

  let wardrobeData: Awaited<ReturnType<typeof getWardrobePageData>>;
  try {
    wardrobeData = await getWardrobePageData();
  } catch (error) {
    console.error("Wardrobe page could not load:", error);
    return <WardrobeLoadError />;
  }
  return <WardrobePage items={wardrobeData.items} tags={wardrobeData.tags} />;
}
