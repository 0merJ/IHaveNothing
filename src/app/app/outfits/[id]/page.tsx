import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OutfitDetailPage } from "@/features/outfits/outfit-detail-page";
import { outfits } from "@/lib/mock-wardrobe";

export const metadata: Metadata = {
  title: "Outfit details",
};

export default async function OutfitDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!outfits.some((outfit) => outfit.id === id)) {
    notFound();
  }
  return <OutfitDetailPage outfitId={id} />;
}
