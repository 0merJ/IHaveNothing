import type { Metadata } from "next";
import { WardrobePage } from "@/features/wardrobe/wardrobe-page";

export const metadata: Metadata = {
  title: "My Wardrobe",
};

export default function WardrobeRoute() {
  return <WardrobePage />;
}
