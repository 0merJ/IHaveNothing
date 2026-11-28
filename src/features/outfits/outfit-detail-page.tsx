"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ActionButton,
  ActionLink,
  EmptyState,
  FavouriteButton,
  Icon,
  ImageFrame,
  LastWornLabel,
  Modal,
  OutfitComposition,
  PageHeading,
  TagChip,
} from "@/components/wardrobe-ui";
import { useMockPreview } from "@/features/mock-preview-context";
import { getItemsForOutfit, outfits } from "@/lib/mock-wardrobe";

export function OutfitDetailPage({ outfitId }: { outfitId: string }) {
  const outfit = outfits.find((candidate) => candidate.id === outfitId);
  const { showNotice } = useMockPreview();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  if (!outfit) {
    return (
      <EmptyState
        description="This sample combination is not in the preview collection."
        title="We couldn't find that outfit."
        action={<ActionLink href="/app/outfits">Back to outfits</ActionLink>}
      />
    );
  }

  const items = getItemsForOutfit(outfit);

  return (
    <div>
      <Link
        className="focus-ring mb-7 inline-flex items-center gap-2 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
        href="/app/outfits"
      >
        <Icon name="arrow-left" size={15} /> My Outfits
      </Link>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)] lg:gap-12">
        <div>
          <div className="relative">
            <OutfitComposition
              aspectClass="aspect-[4/5]"
              className="max-h-[760px]"
              itemIds={outfit.itemIds}
            />
            <div className="absolute top-3 right-3">
              <FavouriteButton outfit={outfit} />
            </div>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {items.map((item) => (
              <Link
                className="focus-ring group block"
                href={`/app/wardrobe/${item.id}`}
                key={item.id}
              >
                <ImageFrame
                  alt={item.name}
                  className="aspect-[4/5]"
                  src={item.image}
                />
                <p className="mt-2 truncate text-xs font-medium">{item.name}</p>
                <p className="mt-1 text-[0.65rem] text-[var(--muted)]">
                  {item.category}
                </p>
              </Link>
            ))}
          </div>
        </div>

        <section>
          <PageHeading
            eyebrow="A combination from your wardrobe"
            title={outfit.name}
            description={outfit.description}
          />
          <div className="flex flex-wrap gap-2">
            {outfit.tags.map((tag) => (
              <TagChip key={tag}>{tag}</TagChip>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-2 border-y border-[var(--line)] py-5">
            <div className="border-r border-[var(--line)] pr-4">
              <p className="text-[0.65rem] font-semibold tracking-[0.15em] text-[var(--muted)] uppercase">
                Worn
              </p>
              <p className="display-font mt-1 text-2xl">
                {outfit.wears} {outfit.wears === 1 ? "time" : "times"}
              </p>
            </div>
            <div className="pl-5">
              <p className="text-[0.65rem] font-semibold tracking-[0.15em] text-[var(--muted)] uppercase">
                Last worn
              </p>
              <p className="mt-2 text-sm text-[var(--foreground)]">
                <LastWornLabel value={outfit.lastWorn} />
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <ActionButton
              icon="check"
              onClick={() =>
                showNotice(
                  "Wear tracking is not connected in this preview. No wear event was recorded.",
                )
              }
            >
              I wore this
            </ActionButton>
            <ActionLink
              href={`/app/outfits/new?edit=${outfit.id}`}
              icon="edit"
              variant="secondary"
            >
              Edit outfit
            </ActionLink>
            <ActionButton
              icon="trash"
              onClick={() => setShowDeleteDialog(true)}
              variant="quiet"
            >
              Delete
            </ActionButton>
          </div>

          <div className="mt-12 border-t border-[var(--line)] pt-7">
            <p className="mb-1 text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
              The full combination
            </p>
            <h2 className="display-font text-3xl tracking-[-0.035em]">
              {items.length} pieces
            </h2>
            <ul className="mt-4 divide-y divide-[var(--line)]">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    className="focus-ring flex items-center justify-between gap-4 py-3 text-sm hover:text-[var(--accent)]"
                    href={`/app/wardrobe/${item.id}`}
                  >
                    <span>{item.name}</span>
                    <span className="text-xs text-[var(--muted)]">
                      {item.category}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {showDeleteDialog ? (
        <Modal
          description="Outfit deletion is unavailable in this preview. This sample combination and its pieces will remain unchanged."
          onClose={() => setShowDeleteDialog(false)}
          title="Delete this outfit?"
        >
          <ActionButton
            onClick={() => {
              setShowDeleteDialog(false);
              showNotice("No outfit data was changed.");
            }}
            variant="secondary"
          >
            Close
          </ActionButton>
        </Modal>
      ) : null}
    </div>
  );
}
