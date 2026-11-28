import Link from "next/link";
import {
  ActionLink,
  Icon,
  ImageFrame,
  PageHeading,
  TagChip,
} from "@/components/wardrobe-ui";
import { OutfitDeleteButton } from "@/features/outfits/outfit-delete-button";
import type { OutfitSummary } from "@/lib/outfits/types";

export function OutfitDetailPage({ outfit }: { outfit: OutfitSummary }) {
  return (
    <div>
      <Link
        className="focus-ring mb-7 inline-flex items-center gap-2 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
        href="/app/outfits"
      >
        <Icon name="arrow-left" size={15} /> My Outfits
      </Link>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)] lg:gap-12">
        <section>
          {outfit.items.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {outfit.items.map((item, index) => (
                <Link
                  className="group focus-ring block"
                  href={`/app/wardrobe/${item.id}`}
                  key={item.id}
                  prefetch={false}
                >
                  <ImageFrame
                    alt={item.name}
                    className="aspect-[4/5]"
                    priority={index === 0}
                    src={item.image}
                  />
                  <p className="mt-2 truncate text-xs font-medium">{item.name}</p>
                  <p className="mt-1 text-[0.65rem] text-[var(--muted)]">
                    {item.category}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex aspect-[4/3] flex-col items-center justify-center border border-dashed border-[var(--line)] bg-white/40 px-6 text-center">
              <Icon name="outfit" size={28} />
              <p className="mt-3 text-sm font-medium">No clothing in this outfit</p>
              <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                Edit it whenever you are ready to add a piece.
              </p>
            </div>
          )}
        </section>

        <section>
          <PageHeading
            eyebrow="A combination from your wardrobe"
            title={outfit.name}
            description={outfit.description || undefined}
          />
          {outfit.tags.length ? (
            <div className="flex flex-wrap gap-2">
              {outfit.tags.map((tag) => (
                <TagChip key={tag.id}>{tag.name}</TagChip>
              ))}
            </div>
          ) : null}

          <div className="mt-8 border-y border-[var(--line)] py-5">
            <p className="text-[0.65rem] font-semibold tracking-[0.15em] text-[var(--muted)] uppercase">
              Pieces
            </p>
            <p className="display-font mt-1 text-2xl">
              {outfit.item_count} {outfit.item_count === 1 ? "item" : "items"}
            </p>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <ActionLink
              href={`/app/outfits/new?edit=${outfit.id}`}
              icon="edit"
              variant="secondary"
            >
              Edit outfit
            </ActionLink>
            <OutfitDeleteButton outfitId={outfit.id} />
          </div>

          <div className="mt-12 border-t border-[var(--line)] pt-7">
            <p className="mb-1 text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
              The full combination
            </p>
            <h2 className="display-font text-3xl tracking-[-0.035em]">
              Clothing items
            </h2>
            {outfit.items.length ? (
              <ul className="mt-4 divide-y divide-[var(--line)]">
                {outfit.items.map((item) => (
                  <li key={item.id}>
                    <Link
                      className="focus-ring flex items-center justify-between gap-4 py-3 text-sm hover:text-[var(--accent)]"
                      href={`/app/wardrobe/${item.id}`}
                      prefetch={false}
                    >
                      <span>{item.name}</span>
                      <span className="text-xs text-[var(--muted)]">
                        {item.category}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-[var(--muted)]">
                Items removed from your wardrobe are automatically removed from this outfit.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
