import type { Metadata } from "next";
import Link from "next/link";
import { OutfitsPage } from "@/features/outfits/outfits-page";
import { OutfitSetupState } from "@/features/outfits/outfit-states";
import {
  getOutfitPageData,
  getOutfitSetupMessage,
} from "@/lib/outfits/server";
import { validateOutfitListFilters } from "@/lib/outfits/validation.mjs";
import { EmptyState } from "@/components/wardrobe-ui";

export const metadata: Metadata = {
  title: "My Outfits",
};

export default async function OutfitsRoute({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const setupMessage = getOutfitSetupMessage();
  if (setupMessage) {
    return <OutfitSetupState message={setupMessage} />;
  }

  const values = await searchParams;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (Array.isArray(value)) {
      for (const entry of value) params.append(key, entry);
    } else if (value !== undefined) {
      params.set(key, value);
    }
  }
  const validation = validateOutfitListFilters(params);
  if (!validation.filters) {
    return (
      <EmptyState
        description={validation.error ?? "Choose different filters and try again."}
        title="Outfit filters are invalid."
        action={<Link className="focus-ring text-sm underline underline-offset-4" href="/app/outfits">Clear filters</Link>}
      />
    );
  }

  let data: Awaited<ReturnType<typeof getOutfitPageData>> | null = null;
  try {
    data = await getOutfitPageData(validation.filters);
  } catch (error) {
    console.error("Outfits page could not load:", error);
  }
  if (!data) {
    return (
      <EmptyState
        description="Your saved outfits could not be loaded. Please try again."
        title="Outfits are unavailable right now."
        action={
          <Link className="focus-ring text-sm underline underline-offset-4" href="/app/outfits">
            Try again
          </Link>
        }
      />
    );
  }
  return (
    <OutfitsPage
      data={data}
      query={validation.filters.query}
      selectedTagIds={validation.filters.tagIds}
      sort={validation.filters.sort}
    />
  );
}
