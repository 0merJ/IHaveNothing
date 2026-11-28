import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/wardrobe-ui";
import { OutfitDetailPage } from "@/features/outfits/outfit-detail-page";
import { OutfitSetupState } from "@/features/outfits/outfit-states";
import {
  getOutfitDetailData,
  getOutfitSetupMessage,
} from "@/lib/outfits/server";
import { isValidOutfitId } from "@/lib/outfits/validation.mjs";

export const metadata: Metadata = {
  title: "Outfit details",
};

export default async function OutfitDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isValidOutfitId(id)) {
    notFound();
  }
  const setupMessage = getOutfitSetupMessage();
  if (setupMessage) {
    return <OutfitSetupState message={setupMessage} />;
  }
  let result: Awaited<ReturnType<typeof getOutfitDetailData>> | null = null;
  try {
    result = await getOutfitDetailData(id);
  } catch (error) {
    console.error("Outfit detail page could not load:", error);
  }
  if (!result) {
    return (
      <EmptyState
        description="This outfit could not be loaded. Please try again."
        title="Outfit details are unavailable right now."
        action={
          <Link className="focus-ring text-sm underline underline-offset-4" href="/app/outfits">
            Back to outfits
          </Link>
        }
      />
    );
  }
  if (!result.outfit) {
    notFound();
  }
  return <OutfitDetailPage outfit={result.outfit} />;
}
