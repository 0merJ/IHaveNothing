import type { Metadata } from "next";
import { ClothingForm } from "@/features/wardrobe/clothing-form";
import { WardrobeSetupState } from "@/features/wardrobe/wardrobe-states";
import { getWardrobeSetupMessage } from "@/lib/wardrobe/server";

export const metadata: Metadata = {
  title: "Add clothing",
};

export default function NewWardrobeItemRoute() {
  const setupMessage = getWardrobeSetupMessage();
  if (setupMessage) {
    return <WardrobeSetupState message={setupMessage} />;
  }
  return <ClothingForm />;
}
