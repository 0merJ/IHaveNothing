"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ActionButton,
  EmptyState,
  Icon,
  OutfitCard,
  OutfitComposition,
  PageHeading,
  TagChip,
} from "@/components/wardrobe-ui";
import { useMockPreview } from "@/features/mock-preview-context";
import {
  outfitTags,
  outfits,
  previewReferenceTime,
} from "@/lib/mock-wardrobe";

export function DiscoverPage() {
  const [favouritesOnly, setFavouritesOnly] = useState(false);
  const [neverWornOnly, setNeverWornOnly] = useState(false);
  const [notRecentlyWorn, setNotRecentlyWorn] = useState(false);
  const [selectedTag, setSelectedTag] = useState("All");
  const [pickedId, setPickedId] = useState<string | null>(null);
  const { isFavourite } = useMockPreview();

  const matchingOutfits = useMemo(() => {
    return outfits.filter((outfit) => {
      const recentlyWorn =
        outfit.lastWorn !== null &&
        previewReferenceTime - new Date(outfit.lastWorn).getTime() <
          7 * 86_400_000;
      return (
        (!favouritesOnly || isFavourite(outfit.id)) &&
        (!neverWornOnly || outfit.wears === 0) &&
        (!notRecentlyWorn || !recentlyWorn) &&
        (selectedTag === "All" || outfit.tags.includes(selectedTag))
      );
    });
  }, [
    favouritesOnly,
    isFavourite,
    neverWornOnly,
    notRecentlyWorn,
    selectedTag,
  ]);

  const pickedOutfit = matchingOutfits.find((outfit) => outfit.id === pickedId);

  const pickOutfit = () => {
    if (!matchingOutfits.length) {
      setPickedId(null);
      return;
    }
    const choices =
      matchingOutfits.length > 1
        ? matchingOutfits.filter((outfit) => outfit.id !== pickedId)
        : matchingOutfits;
    const selected = choices[Math.floor(Math.random() * choices.length)];
    setPickedId(selected.id);
  };

  return (
    <div>
      <PageHeading
        eyebrow="A little nudge, never a rule"
        title="Find an Outfit"
        description="Pick from combinations you've already saved. No new outfits, no algorithm—just a little inspiration."
      />

      <section className="grid gap-8 border-y border-[var(--line)] py-7 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.8fr)] lg:gap-12 lg:py-10">
        <div>
          <p className="mb-1 text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
            Set the mood
          </p>
          <h2 className="display-font text-3xl tracking-[-0.035em]">
            What sounds good?
          </h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              aria-pressed={favouritesOnly}
              className={`focus-ring flex min-h-12 items-center justify-between border px-4 text-left text-sm ${
                favouritesOnly
                  ? "border-[var(--foreground)] bg-[#e9e7de]"
                  : "border-[var(--line)] bg-white/45"
              }`}
              onClick={() => setFavouritesOnly((current) => !current)}
              type="button"
            >
              <span className="flex items-center gap-2">
                <Icon name="heart" size={16} />
                Favourites only
              </span>
              <span className="text-xs text-[var(--muted)]">
                {favouritesOnly ? "On" : "Off"}
              </span>
            </button>
            <button
              aria-pressed={neverWornOnly}
              className={`focus-ring flex min-h-12 items-center justify-between border px-4 text-left text-sm ${
                neverWornOnly
                  ? "border-[var(--foreground)] bg-[#e9e7de]"
                  : "border-[var(--line)] bg-white/45"
              }`}
              onClick={() => setNeverWornOnly((current) => !current)}
              type="button"
            >
              <span className="flex items-center gap-2">
                <Icon name="spark" size={16} />
                Never worn
              </span>
              <span className="text-xs text-[var(--muted)]">
                {neverWornOnly ? "On" : "Off"}
              </span>
            </button>
            <button
              aria-pressed={notRecentlyWorn}
              className={`focus-ring flex min-h-12 items-center justify-between border px-4 text-left text-sm sm:col-span-2 ${
                notRecentlyWorn
                  ? "border-[var(--foreground)] bg-[#e9e7de]"
                  : "border-[var(--line)] bg-white/45"
              }`}
              onClick={() => setNotRecentlyWorn((current) => !current)}
              type="button"
            >
              <span className="flex items-center gap-2">
                <Icon name="clock" size={16} />
                Not worn in the last week
              </span>
              <span className="text-xs text-[var(--muted)]">
                {notRecentlyWorn ? "On" : "Off"}
              </span>
            </button>
          </div>
          <div className="mt-6">
            <p className="mb-3 text-xs font-medium">Outfit tag</p>
            <div className="flex flex-wrap gap-2">
              <TagChip
                onClick={() => setSelectedTag("All")}
                selected={selectedTag === "All"}
              >
                Any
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
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <ActionButton
              disabled={!matchingOutfits.length}
              icon="shuffle"
              onClick={pickOutfit}
            >
              Pick an outfit
            </ActionButton>
            <span className="text-xs text-[var(--muted)]">
              {matchingOutfits.length} {matchingOutfits.length === 1 ? "match" : "matches"}
            </span>
          </div>
        </div>

        <div className="min-h-72 border border-[var(--line)] bg-[#eeece5] p-5 sm:p-7">
          {pickedOutfit ? (
            <div>
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
                    Your pick
                  </p>
                  <h2 className="display-font mt-1 text-3xl tracking-[-0.035em]">
                    {pickedOutfit.name}
                  </h2>
                </div>
                <ActionButton
                  icon="shuffle"
                  onClick={pickOutfit}
                  variant="secondary"
                >
                  Again
                </ActionButton>
              </div>
              <Link
                className="focus-ring group block"
                href={`/app/outfits/${pickedOutfit.id}`}
              >
                <OutfitComposition
                  aspectClass="aspect-[1.5/1]"
                  itemIds={pickedOutfit.itemIds}
                />
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium">
                  See the full outfit <Icon name="arrow-right" size={16} />
                </span>
              </Link>
            </div>
          ) : matchingOutfits.length ? (
            <div className="flex h-full min-h-64 flex-col items-center justify-center text-center">
              <span className="display-font text-5xl text-[var(--accent)]">01</span>
              <p className="mt-3 text-sm font-medium">A good outfit is already waiting.</p>
              <p className="mt-1 max-w-xs text-xs leading-5 text-[var(--muted)]">
                Pick one and see the pieces you&apos;ve already brought together.
              </p>
            </div>
          ) : (
            <EmptyState
              description="Try loosening a filter or clearing the tag. The picker only chooses from saved outfits."
              title="No saved outfits fit those filters."
            />
          )}
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
              Already in your collection
            </p>
            <h2 className="display-font text-3xl tracking-[-0.035em]">
              Browse the possibilities
            </h2>
          </div>
          <span className="text-xs text-[var(--muted)]">
            {matchingOutfits.length} outfits
          </span>
        </div>
        {matchingOutfits.length ? (
          <div className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {matchingOutfits.map((outfit, index) => (
              <OutfitCard
                key={outfit.id}
                outfit={outfit}
                priority={index === 0}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            description="Create an outfit from items in your wardrobe. It will appear here once saved in a future version."
            title="Nothing to discover just yet."
            action={
              <Link
                className="focus-ring inline-flex min-h-11 items-center border border-[var(--foreground)] px-4 text-sm font-medium hover:bg-[var(--foreground)] hover:text-white"
                href="/app/outfits/new"
              >
                Build an outfit
              </Link>
            }
          />
        )}
      </section>
    </div>
  );
}
