"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ActionButton,
  ActionLink,
  EmptyState,
  Icon,
  ImageFrame,
  Modal,
  OutfitCard,
  PageHeading,
  TagChip,
} from "@/components/wardrobe-ui";
import { getOutfitsForItem, clothingItems } from "@/lib/mock-wardrobe";
import { useMockPreview } from "@/features/mock-preview-context";

export function ItemDetailPage({ itemId }: { itemId: string }) {
  const item = clothingItems.find((candidate) => candidate.id === itemId);
  const { showNotice } = useMockPreview();
  const [dialog, setDialog] = useState<"edit" | "delete" | null>(null);

  if (!item) {
    return (
      <EmptyState
        description="This sample item is not in the preview wardrobe."
        title="We couldn't find that piece."
        action={<ActionLink href="/app/wardrobe">Back to wardrobe</ActionLink>}
      />
    );
  }

  const associatedOutfits = getOutfitsForItem(item.id);

  return (
    <div>
      <Link
        className="focus-ring mb-7 inline-flex items-center gap-2 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
        href="/app/wardrobe"
      >
        <Icon name="arrow-left" size={15} /> My Wardrobe
      </Link>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(340px,1.1fr)] lg:gap-14">
        <ImageFrame
          alt={`${item.colour} ${item.subcategory.toLowerCase()}`}
          className="aspect-[4/5] max-h-[720px]"
          priority
          sizes="(max-width: 1024px) 100vw, 45vw"
          src={item.image}
        />
        <section className="flex flex-col">
          <PageHeading
            eyebrow={`${item.category} · ${item.subcategory}`}
            title={item.name}
            description={`${item.colour} · ${item.brand}`}
          />
          <div className="flex flex-wrap gap-2">
            {item.tags.map((tag) => (
              <TagChip key={tag}>{tag}</TagChip>
            ))}
          </div>
          {item.notes ? (
            <p className="mt-6 max-w-lg text-sm leading-7 text-[var(--muted)]">
              {item.notes}
            </p>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <ActionButton
              icon="edit"
              onClick={() => setDialog("edit")}
              variant="secondary"
            >
              Edit item
            </ActionButton>
            <ActionButton
              icon="trash"
              onClick={() => setDialog("delete")}
              variant="quiet"
            >
              Delete
            </ActionButton>
            <ActionLink
              href={`/app/outfits/new?itemId=${item.id}`}
              icon="plus"
            >
              Create outfit with this item
            </ActionLink>
          </div>
          <div className="mt-12 border-t border-[var(--line)] pt-7">
            <div className="mb-5 flex items-end justify-between gap-3">
              <div>
                <p className="mb-1 text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
                  Made with this piece
                </p>
                <h2 className="display-font text-3xl tracking-[-0.035em]">
                  Outfits it belongs to
                </h2>
              </div>
              <span className="text-xs text-[var(--muted)]">
                {associatedOutfits.length}
              </span>
            </div>
            {associatedOutfits.length ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {associatedOutfits.map((outfit) => (
                  <OutfitCard key={outfit.id} outfit={outfit} />
                ))}
              </div>
            ) : (
              <EmptyState
                description="Start with this piece and build a combination around it."
                title="This piece hasn't been styled yet."
                action={
                  <ActionLink
                    href={`/app/outfits/new?itemId=${item.id}`}
                    icon="plus"
                  >
                    Create an outfit
                  </ActionLink>
                }
              />
            )}
          </div>
        </section>
      </div>

      {dialog ? (
        <Modal
          description={
            dialog === "delete"
              ? "Deleting a wardrobe item is unavailable in this preview. Your outfits and this item will stay unchanged."
              : "Editing wardrobe items is not connected in this preview. Your sample item will stay unchanged."
          }
          onClose={() => setDialog(null)}
          title={dialog === "delete" ? "Delete this item?" : "Edit this item"}
        >
          <ActionButton
            onClick={() => {
              setDialog(null);
              showNotice("No wardrobe data was changed.");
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
