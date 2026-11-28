"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ActionButton,
  ActionLink,
  EmptyState,
  Icon,
  ImageFrame,
  Modal,
  PageHeading,
  TagChip,
} from "@/components/wardrobe-ui";
import type { ClothingView } from "@/lib/wardrobe/types";

type RelatedOutfit = {
  id: string;
  name: string;
  item_count: number;
  is_incomplete: boolean;
};

type ItemDetailPageProps = {
  item: ClothingView;
  relatedOutfits: RelatedOutfit[];
};

export function ItemDetailPage({
  item,
  relatedOutfits,
}: ItemDetailPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const warning = searchParams.get("warning");
  const itemName = item.name?.trim() || `${item.category} item`;

  async function deleteItem() {
    setDeleteError(null);
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/wardrobe/${item.id}`, {
        method: "DELETE",
      });
      let result: { error?: string; cleanupWarning?: string | null };
      try {
        result = (await response.json()) as {
          error?: string;
          cleanupWarning?: string | null;
        };
      } catch {
        throw new Error("The server returned an unreadable response.");
      }

      if (!response.ok) {
        throw new Error(result.error ?? "The item could not be deleted.");
      }

      const destination = result.cleanupWarning
        ? `/app/wardrobe?warning=${encodeURIComponent(result.cleanupWarning)}`
        : "/app/wardrobe";
      router.replace(destination);
      router.refresh();
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "The item could not be deleted. Please try again.",
      );
      setIsDeleting(false);
    }
  }

  const details = [
    { label: "Category", value: item.category },
    { label: "Colour", value: item.colour || "Not added" },
    { label: "Brand", value: item.brand || "Not added" },
    {
      label: "Added",
      value: new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(item.created_at)),
    },
  ];

  return (
    <div>
      {warning ? (
        <p
          aria-live="polite"
          className="mb-6 border border-[var(--line)] bg-white/70 px-4 py-3 text-sm text-[var(--muted)]"
          role="status"
        >
          {warning}
        </p>
      ) : null}
      <Link
        className="focus-ring mb-7 inline-flex items-center gap-2 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
        href="/app/wardrobe"
      >
        <Icon name="arrow-left" size={15} /> My Wardrobe
      </Link>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(340px,1.1fr)] lg:gap-14">
        <ImageFrame
          alt={`${item.colour ? `${item.colour} ` : ""}${item.name ?? item.category}`}
          className="aspect-[4/5] max-h-[720px]"
          priority
          sizes="(max-width: 1024px) 100vw, 45vw"
          src={item.image}
        />
        <section className="flex flex-col">
          <PageHeading
            eyebrow={item.category}
            title={itemName}
            description={
              [item.colour, item.brand].filter(Boolean).join(" · ") ||
              "Your wardrobe, your details."
            }
          />
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-[var(--line)] py-5 text-sm">
            {details.map((detail) => (
              <div key={detail.label}>
                <dt className="text-xs text-[var(--muted)]">{detail.label}</dt>
                <dd className="mt-1">{detail.value}</dd>
              </div>
            ))}
          </dl>
          {item.tags.length ? (
            <div className="mt-5">
              <p className="mb-2 text-xs text-[var(--muted)]">Tags</p>
              <div className="flex flex-wrap gap-2">
                {item.tags.map((tag) => (
                  <TagChip key={tag.id}>{tag.name}</TagChip>
                ))}
              </div>
            </div>
          ) : null}
          <div className="mt-7">
            <p className="mb-2 text-xs font-medium text-[var(--muted)]">Notes</p>
            <p className="max-w-lg whitespace-pre-wrap text-sm leading-7">
              {item.notes || "No notes added."}
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <ActionLink
              href={`/app/wardrobe/${item.id}/edit`}
              icon="edit"
              variant="secondary"
            >
              Edit item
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
                {relatedOutfits.length}
              </span>
            </div>
            {relatedOutfits.length ? (
              <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {relatedOutfits.map((outfit) => (
                  <li
                    className="flex items-center justify-between gap-4 py-4"
                    key={outfit.id}
                  >
                    <div>
                      <p className="text-sm font-medium">{outfit.name}</p>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {outfit.item_count}{" "}
                        {outfit.item_count === 1 ? "piece" : "pieces"}
                        {outfit.is_incomplete ? " · Incomplete" : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                description="Saved outfits that include this piece will appear here."
                title="This piece hasn't been styled yet."
              />
            )}
          </div>
        </section>
      </div>

      {showDeleteDialog ? (
        <Modal
          description={
            relatedOutfits.length
              ? `This piece is used in ${relatedOutfits.length} ${
                  relatedOutfits.length === 1 ? "outfit" : "outfits"
                }. Deleting it removes those links, but keeps the outfits. Any outfit left empty will be marked incomplete.`
              : "This permanently removes the clothing item and its image from your wardrobe."
          }
          eyebrow="Confirm deletion"
          onClose={() => {
            if (!isDeleting) {
              setShowDeleteDialog(false);
              setDeleteError(null);
            }
          }}
          title="Delete this item?"
        >
          {deleteError ? (
            <p
              aria-live="assertive"
              className="mb-4 text-sm text-red-800"
              role="alert"
            >
              {deleteError}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <ActionButton
              disabled={isDeleting}
              icon="trash"
              onClick={deleteItem}
            >
              {isDeleting ? "Deleting…" : "Delete item"}
            </ActionButton>
            <ActionButton
              disabled={isDeleting}
              onClick={() => setShowDeleteDialog(false)}
              variant="secondary"
            >
              Keep item
            </ActionButton>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
