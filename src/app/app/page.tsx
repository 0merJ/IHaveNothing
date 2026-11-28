import Link from "next/link";
import {
  ActionLink,
  ClothingCard,
  EmptyState,
  Icon,
  OutfitCard,
  PageHeading,
} from "@/components/wardrobe-ui";
import { outfits } from "@/lib/mock-wardrobe";
import {
  getDashboardWardrobeData,
  getWardrobeSetupMessage,
} from "@/lib/wardrobe/server";
import type { ClothingView } from "@/lib/wardrobe/types";

export default async function DashboardPage() {
  const setupMessage = getWardrobeSetupMessage();
  let itemCount: number | null = null;
  let recentlyAdded: ClothingView[] = [];
  let wardrobeLoadFailed = false;

  if (!setupMessage) {
    try {
      const wardrobe = await getDashboardWardrobeData();
      itemCount = wardrobe.itemCount;
      recentlyAdded = wardrobe.recentlyAdded;
    } catch (error) {
      console.error("Dashboard wardrobe data could not load:", error);
      wardrobeLoadFailed = true;
    }
  }

  const recentlyWorn = [...outfits]
    .filter((outfit) => outfit.lastWorn)
    .sort(
      (first, second) =>
        new Date(second.lastWorn ?? 0).getTime() -
        new Date(first.lastWorn ?? 0).getTime(),
    )
    .slice(0, 3);

  return (
    <div>
      <PageHeading
        eyebrow="Your wardrobe, ready to go"
        title="What are we wearing?"
        description="A little less staring at the wardrobe. A little more wearing what you love."
        action={
          <>
            <ActionLink href="/app/wardrobe/new" icon="plus">
              Add clothing
            </ActionLink>
            <ActionLink href="/app/outfits" variant="secondary">
              Outfit preview
            </ActionLink>
          </>
        }
      />

      <section className="mb-12 grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-4 border-y border-[var(--line)] py-4 sm:border-r sm:border-y-0 sm:py-2">
          <span className="display-font text-3xl">{itemCount ?? "—"}</span>
          <span className="text-xs leading-5 text-[var(--muted)]">
            {itemCount === null ? (
              <>
                wardrobe data
                <br />
                unavailable
              </>
            ) : (
              <>
                pieces in
                <br />
                your wardrobe
              </>
            )}
          </span>
        </div>
        <div className="flex items-center gap-4 border-b border-[var(--line)] py-4 sm:border-r sm:border-b-0 sm:py-2">
          <span className="display-font text-3xl">{outfits.length}</span>
          <span className="text-xs leading-5 text-[var(--muted)]">
            sample combinations
            <br />
            preview only
          </span>
        </div>
        <div className="flex items-center gap-4 py-4 sm:py-2">
          <span className="display-font text-3xl">
            {outfits.filter((outfit) => outfit.wears === 0).length}
          </span>
          <span className="text-xs leading-5 text-[var(--muted)]">
            sample outfits
            <br />
            not saved
          </span>
        </div>
      </section>

      <section className="mb-14">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
              Preview data · not saved
            </p>
            <h2 className="display-font text-3xl tracking-[-0.035em]">
              Recently worn
            </h2>
          </div>
          <Link
            className="focus-ring inline-flex items-center gap-2 pb-1 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
            href="/app/outfits"
          >
            Outfit preview <Icon name="arrow-right" size={15} />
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
            description="Saved outfit history will appear here in a later phase."
            title="No outfit history yet."
          />
        )}
      </section>

      <section className="mb-14">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
              Your real wardrobe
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
            {recentlyAdded.slice(0, 4).map((item) => (
              <ClothingCard item={item} key={item.id} />
            ))}
          </div>
        ) : setupMessage ? (
          <EmptyState
            description={setupMessage}
            title="Connect wardrobe storage to see your clothing."
          />
        ) : wardrobeLoadFailed ? (
          <EmptyState
            description="Your clothing is still saved. Try opening the wardrobe again."
            title="We couldn’t load recently added clothing."
            action={<ActionLink href="/app/wardrobe">Retry wardrobe</ActionLink>}
          />
        ) : (
          <EmptyState
            description="Start by adding the clothes you already own."
            title="Your wardrobe is looking a little empty."
            action={
              <ActionLink href="/app/wardrobe/new">
                Add clothing
              </ActionLink>
            }
          />
        )}
      </section>

      <section className="border-t border-[var(--line)] pt-8">
        <div className="mb-5">
          <p className="mb-1 text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
            Saved outfit links
          </p>
          <h2 className="display-font text-3xl tracking-[-0.035em]">
            What goes with it?
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Choose a piece to view any saved outfit links. Outfit creation is not
            connected yet.
          </p>
        </div>
        {recentlyAdded.length > 4 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {recentlyAdded.slice(4, 8).map((item) => (
              <ClothingCard item={item} key={item.id} />
            ))}
          </div>
        ) : setupMessage ? (
          <EmptyState
            description="Connect Supabase to browse your own wardrobe items."
            title="Your clothing will appear here."
          />
        ) : wardrobeLoadFailed ? (
          <EmptyState
            description="Your clothing is still saved. Try opening the wardrobe again."
            title="We couldn’t load your clothing."
            action={<ActionLink href="/app/wardrobe">Retry wardrobe</ActionLink>}
          />
        ) : recentlyAdded.length ? (
          <EmptyState
            description="Add a few more pieces to keep exploring your wardrobe."
            title="More pieces will appear here."
            action={<ActionLink href="/app/wardrobe/new">Add clothing</ActionLink>}
          />
        ) : (
          <EmptyState
            description="Add a few pieces first, then browse any outfits connected to them."
            title="Start with a piece."
            action={<ActionLink href="/app/wardrobe/new">Add clothing</ActionLink>}
          />
        )}
      </section>
    </div>
  );
}
