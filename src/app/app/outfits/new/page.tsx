import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/wardrobe-ui";
import { OutfitBuilder } from "@/features/outfits/outfit-builder";
import { OutfitSetupState } from "@/features/outfits/outfit-states";
import {
  getOutfitEditorData,
  getOutfitSetupMessage,
} from "@/lib/outfits/server";
import { isValidOutfitId } from "@/lib/outfits/validation.mjs";

export const metadata: Metadata = {
  title: "Create an outfit",
};

export default async function OutfitBuilderRoute({
  searchParams,
}: {
  searchParams: Promise<{ itemId?: string; edit?: string }>;
}) {
  const { itemId, edit } = await searchParams;
  const setupMessage = getOutfitSetupMessage();
  if (setupMessage) {
    return <OutfitSetupState message={setupMessage} />;
  }

  const validEditId = edit && isValidOutfitId(edit) ? edit : undefined;
  const validItemId = itemId && isValidOutfitId(itemId) ? itemId : undefined;
  let data: Awaited<ReturnType<typeof getOutfitEditorData>> | null = null;
  try {
    data = await getOutfitEditorData({
      outfitId: validEditId,
      preselectedItemId: validItemId,
    });
  } catch (error) {
    console.error("Outfit editor could not load:", error);
  }
  if (!data) {
    return (
      <EmptyState
        description="The outfit builder could not load your data. Please try again."
        title="Outfit builder is unavailable right now."
        action={
          <Link className="focus-ring text-sm underline underline-offset-4" href="/app/outfits/new">
            Try again
          </Link>
        }
      />
    );
  }
  if (data.outfitNotFound || (edit && !validEditId)) {
    return (
      <EmptyState
        description="This outfit may have been removed or may belong to another account."
        title="We couldn't find that outfit."
        action={
          <Link className="focus-ring text-sm underline underline-offset-4" href="/app/outfits">
            Back to outfits
          </Link>
        }
      />
    );
  }

  return (
    <OutfitBuilder
      cancelHref={data.outfit ? `/app/outfits/${data.outfit.id}` : "/app/outfits"}
      initialDescription={data.outfit?.description ?? ""}
      initialItems={data.selectedItems}
      initialName={data.outfit?.name ?? ""}
      initialSelectedTagIds={data.selectedTagIds}
      initialTags={data.tags}
      mode={data.outfit ? "edit" : "create"}
      outfitId={data.outfit?.id ?? null}
      preselectedItemNotFound={
        data.preselectedItemNotFound || Boolean(itemId && !validItemId)
      }
    />
  );
}
