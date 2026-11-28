import type { Metadata } from "next";
import { OutfitsPage } from "@/features/outfits/outfits-page";

export const metadata: Metadata = {
  title: "My Outfits",
};

export default function OutfitsRoute() {
  return <OutfitsPage />;
}
