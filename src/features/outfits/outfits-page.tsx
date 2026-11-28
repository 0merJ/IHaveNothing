"use client";

import { useMemo, useState } from "react";
import {
  ActionLink,
  EmptyState,
  OutfitCard,
  PageHeading,
  SearchField,
  TagChip,
} from "@/components/wardrobe-ui";
import { useMockPreview } from "@/features/mock-preview-context";
import { outfitTags, outfits } from "@/lib/mock-wardrobe";
import { Icon } from "@/components/wardrobe-ui";

type SortMode =
  | "recent"
  | "most-worn"
  | "least-worn"
  | "recently-worn"
  | "least-recently-worn"
  | "never-worn";

export function OutfitsPage() {
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("All");
  const [sortMode, setSortMode] = useState<SortMode>("recent");
  const [favouritesOnly, setFavouritesOnly] = useState(false);
  const { isFavourite } = useMockPreview();

  const filteredOutfits = useMemo(() => {
    const search = query.trim().toLowerCase();
    const result = outfits.filter((outfit) => {
      const matchesSearch =
        !search ||
        [outfit.name, outfit.description, ...outfit.tags]
          .join(" ")
          .toLowerCase()
          .includes(search);
      return (
        matchesSearch &&
        (!favouritesOnly || isFavourite(outfit.id)) &&
        (selectedTag === "All" || outfit.tags.includes(selectedTag))
      );
    });

    return result.sort((first, second) => {
      if (sortMode === "most-worn") return second.wears - first.wears;
      if (sortMode === "least-worn") return first.wears - second.wears;
      if (sortMode === "never-worn") {
        return Number(first.wears > 0) - Number(second.wears > 0);
      }
      if (sortMode === "recently-worn") {
        return (
          new Date(second.lastWorn ?? 0).getTime() -
          new Date(first.lastWorn ?? 0).getTime()
        );
      }
      if (sortMode === "least-recently-worn") {
        return (
          new Date(first.lastWorn ?? 0).getTime() -
          new Date(second.lastWorn ?? 0).getTime()
        );
      }
      return (
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime()
      );
    });
  }, [favouritesOnly, isFavourite, query, selectedTag, sortMode]);

  return (
    <div>
      <PageHeading
        eyebrow="Combinations that are already yours"
        title="My Outfits"
        description="A little collection of things you already know you like."
        action={
          <ActionLink href="/app/outfits/new" icon="plus">
            Create an outfit
          </ActionLink>
        }
      />

      <section aria-label="Outfit filters" className="mb-7">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <SearchField
            label="Search outfits"
            onChange={setQuery}
            placeholder="Search outfits or tags"
            value={query}
          />
          <div className="flex flex-wrap items-center gap-2">
            <TagChip
              onClick={() => setSelectedTag("All")}
              selected={selectedTag === "All"}
            >
              All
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
            <button
              aria-pressed={favouritesOnly}
              className={`focus-ring inline-flex min-h-7 items-center gap-1.5 border px-2.5 text-[0.68rem] tracking-wide transition-colors ${
                favouritesOnly
                  ? "border-[var(--foreground)] bg-[var(--foreground)] text-white"
                  : "border-[var(--line)] bg-white/50 text-[var(--muted)] hover:border-[var(--foreground)]"
              }`}
              onClick={() => setFavouritesOnly((current) => !current)}
              type="button"
            >
              <Icon name="heart" size={13} />
              Favourites
            </button>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-3">
          <p className="text-xs text-[var(--muted)]">
            {filteredOutfits.length} of {outfits.length} outfits
            {selectedTag !== "All" ? ` · ${selectedTag}` : ""}
            {favouritesOnly ? " · favourites" : ""}
          </p>
          <label className="flex min-h-10 items-center gap-2 text-xs text-[var(--muted)]">
            Sort by
            <select
              aria-label="Sort outfits"
              className="focus-ring min-h-9 border border-[var(--line)] bg-white/60 px-3 text-sm text-[var(--foreground)]"
              onChange={(event) => setSortMode(event.target.value as SortMode)}
              value={sortMode}
            >
              <option value="recent">Recently created</option>
              <option value="recently-worn">Recently worn</option>
              <option value="least-recently-worn">Least recently worn</option>
              <option value="most-worn">Most worn</option>
              <option value="least-worn">Least worn</option>
              <option value="never-worn">Never worn first</option>
            </select>
          </label>
        </div>
      </section>

      {filteredOutfits.length ? (
        <div className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredOutfits.map((outfit, index) => (
            <OutfitCard
              key={outfit.id}
              outfit={outfit}
              priority={index === 0}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          description="Try another search or choose a different tag."
          title="No outfits match those filters."
          action={
            <button
              className="focus-ring text-sm underline underline-offset-4"
              onClick={() => {
                setQuery("");
                setSelectedTag("All");
                setFavouritesOnly(false);
              }}
              type="button"
            >
              Clear filters
            </button>
          }
        />
      )}

      <p className="mt-8 text-xs text-[var(--muted)]">
        {outfits.filter((outfit) => isFavourite(outfit.id)).length} saved
        favourites in this session preview.
      </p>
    </div>
  );
}
