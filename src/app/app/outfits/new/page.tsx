import type { Metadata } from "next";
import { OutfitBuilder } from "@/features/outfits/outfit-builder";
import { getClothingItem, getOutfit } from "@/lib/mock-wardrobe";

export const metadata: Metadata = {
  title: "Create an outfit",
};

export default async function OutfitBuilderRoute({
  searchParams,
}: {
  searchParams: Promise<{ itemId?: string; edit?: string }>;
}) {
  const { itemId, edit } = await searchParams;
  const startingItem = itemId ? getClothingItem(itemId) : undefined;
  const editing = edit ? getOutfit(edit) : undefined;

  return (
    <OutfitBuilder
      cancelHref={editing ? `/app/outfits/${editing.id}` : "/app/outfits"}
      initialDescription={editing?.description ?? ""}
      initialItemIds={editing?.itemIds ?? (startingItem ? [startingItem.id] : [])}
      initialName={editing?.name ?? ""}
      initialTags={editing?.tags ?? []}
      mode={editing ? "edit" : "create"}
    />
  );
}
