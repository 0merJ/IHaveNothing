import Link from "next/link";
import {
  ActionLink,
  EmptyState,
  PageHeading,
} from "@/components/wardrobe-ui";
import { OutfitCard } from "@/features/outfits/outfit-card";
import type { OutfitPageData } from "@/lib/outfits/types";

export function OutfitsPage({
  data,
  query,
  selectedTagIds,
  sort,
}: {
  data: OutfitPageData;
  query: string;
  selectedTagIds: string[];
  sort: "recent" | "name";
}) {
  const filtersActive = Boolean(query || selectedTagIds.length);
  const nextParams = new URLSearchParams();
  if (query) nextParams.set("q", query);
  if (sort !== "recent") nextParams.set("sort", sort);
  for (const tagId of selectedTagIds) nextParams.append("tag", tagId);
  const nextOffset = data.offset + data.pageSize;
  nextParams.set("offset", String(nextOffset));
  const previousParams = new URLSearchParams(nextParams);
  previousParams.set("offset", String(Math.max(0, data.offset - data.pageSize)));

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

      <form
        action="/app/outfits"
        aria-label="Outfit filters"
        className="mb-8 border-y border-[var(--line)] py-4"
        method="get"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="grid min-w-0 flex-1 gap-1.5 text-xs text-[var(--muted)]">
            Search outfits
            <input
              className="focus-ring min-h-11 border border-[var(--line)] bg-white/60 px-3 text-sm text-[var(--foreground)] outline-none"
              defaultValue={query}
              maxLength={100}
              name="q"
              placeholder="Search by name"
              type="search"
            />
          </label>
          <label className="grid gap-1.5 text-xs text-[var(--muted)]">
            Sort
            <select
              className="focus-ring min-h-11 border border-[var(--line)] bg-white/60 px-3 text-sm text-[var(--foreground)]"
              defaultValue={sort}
              name="sort"
            >
              <option value="recent">Recently created</option>
              <option value="name">Name A–Z</option>
            </select>
          </label>
          <button className="focus-ring min-h-11 bg-[var(--foreground)] px-4 text-sm font-medium text-white hover:bg-[var(--accent)]">
            Apply filters
          </button>
        </div>

        {data.tags.length ? (
          <fieldset className="mt-4">
            <legend className="mb-2 text-xs text-[var(--muted)]">
              Filter by any selected tag
            </legend>
            <div className="flex flex-wrap gap-2">
              {data.tags.map((tag) => (
                <label
                  className="inline-flex min-h-9 cursor-pointer items-center gap-2 border border-[var(--line)] bg-white/50 px-3 text-xs hover:border-[var(--foreground)]"
                  key={tag.id}
                >
                  <input
                    className="accent-[var(--foreground)]"
                    defaultChecked={selectedTagIds.includes(tag.id)}
                    name="tag"
                    type="checkbox"
                    value={tag.id}
                  />
                  {tag.name}
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}
        {filtersActive ? (
          <Link
            className="focus-ring mt-3 inline-block text-xs text-[var(--muted)] underline underline-offset-4 hover:text-[var(--foreground)]"
            href="/app/outfits"
          >
            Clear filters
          </Link>
        ) : null}
      </form>

      <p className="mb-5 text-xs text-[var(--muted)]">
        {data.totalCount
          ? `Showing ${data.offset + 1}–${Math.min(data.offset + data.outfits.length, data.totalCount)} of ${data.totalCount} outfits`
          : "0 outfits"}
        {selectedTagIds.length ? " · matching any selected tag" : ""}
      </p>

      {data.outfits.length ? (
        <div className="grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.outfits.map((outfit, index) => (
            <OutfitCard
              key={outfit.id}
              outfit={outfit}
              priority={index === 0}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          description={
            filtersActive
              ? "Try another search or clear the selected tags."
              : "Start by putting a few pieces together. You can save an outfit even before choosing clothing."
          }
          title={filtersActive ? "No outfits match those filters." : "No outfits yet."}
          action={
            filtersActive ? (
              <Link
                className="focus-ring text-sm underline underline-offset-4"
                href="/app/outfits"
              >
                Clear filters
              </Link>
            ) : (
              <ActionLink href="/app/outfits/new" icon="plus">
                Create your first outfit
              </ActionLink>
            )
          }
        />
      )}

      {data.hasMore || data.offset > 0 ? (
        <div className="mt-9 flex justify-center gap-3">
          {data.offset > 0 ? (
            <Link
              className="focus-ring inline-flex min-h-11 items-center border border-[var(--line)] bg-white/60 px-5 text-sm hover:border-[var(--foreground)]"
              href={`/app/outfits?${previousParams.toString()}`}
            >
              Previous page
            </Link>
          ) : null}
          {data.hasMore ? (
            <Link
              className="focus-ring inline-flex min-h-11 items-center border border-[var(--line)] bg-white/60 px-5 text-sm hover:border-[var(--foreground)]"
              href={`/app/outfits?${nextParams.toString()}`}
            >
              Next page
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
