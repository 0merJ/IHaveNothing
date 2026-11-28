import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ItemDetailPage } from "@/features/wardrobe/item-detail-page";
import { clothingItems } from "@/lib/mock-wardrobe";

export const metadata: Metadata = {
  title: "Clothing item",
};

export default async function WardrobeItemRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!clothingItems.some((item) => item.id === id)) {
    notFound();
  }
  return <ItemDetailPage itemId={id} />;
}
