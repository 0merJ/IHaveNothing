"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  EmptyState,
  OutfitCard,
  PageHeading,
  SearchField,
  TagChip,
} from "@/components/wardrobe-ui";
import { useMockPreview } from "@/features/mock-preview-context";
import { outfitTags, outfits } from "@/lib/mock-wardrobe";

export function FavouritesPage() {
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("All");
  const [sortMode, setSortMode] = useState<"recent" | "most-worn">("recent");
  const { favourites } = useMockPreview();

  const favouriteOutfits = useMemo(() => {
    const search = query.trim().toLowerCase();
    return outfits
      .filter((outfit) => favourites.includes(outfit.id))
      .filter(
        (outfit) =>
          (selectedTag === "All" || outfit.tags.includes(selectedTag)) &&
          (!search ||
            [outfit.name, outfit.description, ...outfit.tags]
              .join(" ")
              .toLowerCase()
              .includes(search)),
      )
      .sort((first, second) =>
        sortMode === "most-worn"
          ? second.wears - first.wears
          : new Date(second.createdAt).getTime() -
            new Date(first.createdAt).getTime(),
      );
  }, [favourites, query, selectedTag, sortMode]);

  return (
    <div>
      <PageHeading
        eyebrow="The combinations you come back to"
        title="Favourites"
        description="Keep the outfits that feel most like you close at hand."
      />

      {favourites.length ? (
        <>
          <div className="mb-7 flex flex-col gap-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <SearchField
                label="Search favourites"
                onChange={setQuery}
                placeholder="Search favourites"
                value={query}
              />
              <label className="flex min-h-10 items-center gap-2 text-xs text-[var(--muted)]">
                Sort by
                <select
                  aria-label="Sort favourites"
                  className="focus-ring min-h-9 border border-[var(--line)] bg-white/60 px-3 text-sm text-[var(--foreground)]"
                  onChange={(event) =>
                    setSortMode(event.target.value as "recent" | "most-worn")
                  }
                  value={sortMode}
                >
                  <option value="recent">Recently saved</option>
                  <option value="most-worn">Most worn</option>
                </select>
              </label>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter favourites by tag">
              <TagChip
                onClick={() => setSelectedTag("All")}
                selected={selectedTag === "All"}
              >
                All tags
              </TagChip>
              {outfitTags.map((tag) => (
                <TagChip
                  key={tag}
                  onClick={() =>
                    setSelectedTag((current) => (current === tag ? "All" : tag))
                  }
                  selected={selectedTag === tag}
                >
                  {tag}
                </TagChip>
              ))}
            </div>
          </div>
          {favouriteOutfits.length ? (
            <div className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {favouriteOutfits.map((outfit, index) => (
                <OutfitCard
                  key={outfit.id}
                  outfit={outfit}
                  priority={index === 0}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              description="Try another search or tag to find the outfit you&apos;re looking for."
              title="No favourites match those filters."
              action={
                <button
                  className="focus-ring text-sm underline underline-offset-4"
                  onClick={() => {
                    setQuery("");
                    setSelectedTag("All");
                  }}
                  type="button"
                >
                  Clear filters
                </button>
              }
            />
          )}
        </>
      ) : (
        <EmptyState
          eyebrow="Keep your best combinations close"
          title="Nothing favourite-worthy yet?"
          description="Heart the outfits you love and they’ll show up here. Your preview favourites only last for this browser session."
          action={
            <Link
              className="focus-ring inline-flex min-h-11 items-center border border-[var(--foreground)] px-4 text-sm font-medium hover:bg-[var(--foreground)] hover:text-white"
              href="/app/outfits"
            >
              Browse outfits
            </Link>
          }
        />
      )}
    </div>
  );
}
