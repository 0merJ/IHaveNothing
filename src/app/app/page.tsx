"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ActionLink,
  ClothingCard,
  EmptyState,
  Icon,
  OutfitCard,
  PageHeading,
} from "@/components/wardrobe-ui";
import { clothingItems, outfits } from "@/lib/mock-wardrobe";

export default function DashboardPage() {
  const recentlyWorn = useMemo(
    () =>
      [...outfits]
        .filter((outfit) => outfit.lastWorn)
        .sort(
          (first, second) =>
            new Date(second.lastWorn ?? 0).getTime() -
            new Date(first.lastWorn ?? 0).getTime(),
        )
        .slice(0, 3),
    [],
  );
  const recentlyAdded = clothingItems.slice(0, 4);

  return (
    <div>
      <PageHeading
        eyebrow="Your wardrobe, ready to go"
        title="What are we wearing?"
        description="A little less staring at the wardrobe. A little more wearing what you love."
        action={
          <>
            <ActionLink href="/app/outfits/new" icon="plus">
              Create an outfit
            </ActionLink>
            <ActionLink
              href="/app/discover"
              icon="shuffle"
              variant="secondary"
            >
              Find an Outfit
            </ActionLink>
          </>
        }
      />

      <section className="mb-12 grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-4 border-y border-[var(--line)] py-4 sm:border-r sm:border-y-0 sm:py-2">
          <span className="display-font text-3xl">{clothingItems.length}</span>
          <span className="text-xs leading-5 text-[var(--muted)]">
            pieces in
            <br />
            your wardrobe
          </span>
        </div>
        <div className="flex items-center gap-4 border-b border-[var(--line)] py-4 sm:border-r sm:border-b-0 sm:py-2">
          <span className="display-font text-3xl">{outfits.length}</span>
          <span className="text-xs leading-5 text-[var(--muted)]">
            combinations
            <br />
            ready to wear
          </span>
        </div>
        <div className="flex items-center gap-4 py-4 sm:py-2">
          <span className="display-font text-3xl">
            {outfits.filter((outfit) => outfit.wears === 0).length}
          </span>
          <span className="text-xs leading-5 text-[var(--muted)]">
            outfits still
            <br />
            waiting for a day
          </span>
        </div>
      </section>

      <section className="mb-14">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
              Ready when you are
            </p>
            <h2 className="display-font text-3xl tracking-[-0.035em]">
              Recently worn
            </h2>
          </div>
          <Link
            className="focus-ring inline-flex items-center gap-2 pb-1 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
            href="/app/outfits"
          >
            All outfits <Icon name="arrow-right" size={15} />
          </Link>
        </div>
        {recentlyWorn.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recentlyWorn.map((outfit, index) => (
              <OutfitCard
                key={outfit.id}
                outfit={outfit}
                priority={index === 0}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            description="Save a combination to keep it ready for the next time you need it."
            title="You haven't put anything together yet."
            action={<ActionLink href="/app/outfits/new">Create an outfit</ActionLink>}
          />
        )}
      </section>

      <section className="mb-14">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
              A fresh look
            </p>
            <h2 className="display-font text-3xl tracking-[-0.035em]">
              Recently added
            </h2>
          </div>
          <Link
            className="focus-ring inline-flex items-center gap-2 pb-1 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
            href="/app/wardrobe"
          >
            View wardrobe <Icon name="arrow-right" size={15} />
          </Link>
        </div>
        {recentlyAdded.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-4 lg:grid-cols-4">
            {recentlyAdded.map((item) => (
              <ClothingCard item={item} key={item.id} />
            ))}
          </div>
        ) : (
          <EmptyState
            description="Start by adding the clothes you already own."
            title="Your wardrobe is looking a little empty."
            action={
              <ActionLink href="/app/wardrobe">
                Open your wardrobe
              </ActionLink>
            }
          />
        )}
      </section>

      <section className="border-t border-[var(--line)] pt-8">
        <div className="mb-5">
          <p className="mb-1 text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
            Start with a favourite piece
          </p>
          <h2 className="display-font text-3xl tracking-[-0.035em]">
            What goes with it?
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Choose any item to see the outfits you have already put together.
          </p>
        </div>
        {clothingItems.length ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {clothingItems.slice(4, 8).map((item) => (
              <ClothingCard item={item} key={item.id} />
            ))}
          </div>
        ) : (
          <EmptyState
            description="Add a few pieces first, then see the outfits you build with them."
            title="Start with a piece."
            action={<ActionLink href="/app/wardrobe">Add clothing</ActionLink>}
          />
        )}
      </section>
    </div>
  );
}
