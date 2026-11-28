"use client";

import { useMemo, useState } from "react";
import {
  ActionLink,
  ClothingCard,
  EmptyState,
  PageHeading,
  SearchField,
} from "@/components/wardrobe-ui";
import { useSearchParams } from "next/navigation";
import {
  clothingCategories,
  type ClothingCategory,
  type ClothingView,
} from "@/lib/wardrobe/types";

type CategoryFilter = "All" | ClothingCategory;
type SortMode = "newest" | "oldest" | "name";

export function WardrobePage({ items }: { items: ClothingView[] }) {
  const searchParams = useSearchParams();
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [search, setSearch] = useState("");

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items
      .filter((item) => category === "All" || item.category === category)
      .filter(
        (item) =>
          !query ||
          [
            item.name,
            item.category,
            item.subcategory,
            item.brand,
            item.colour,
            item.notes,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(query),
      )
      .sort((first, second) => {
        if (sortMode === "name") {
          return (first.name ?? first.category).localeCompare(
            second.name ?? second.category,
          );
        }
        const order =
          new Date(second.created_at).getTime() -
          new Date(first.created_at).getTime();
        return sortMode === "newest" ? order : -order;
      });
  }, [category, items, search, sortMode]);

  const warning = searchParams.get("warning");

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
      <PageHeading
        eyebrow="The pieces you already own"
        title="My Wardrobe"
        description="A visual home for everything you love to wear."
        action={
          <ActionLink href="/app/wardrobe/new" icon="plus">
            Add clothing
          </ActionLink>
        }
      />

      <section aria-label="Wardrobe filters" className="mb-7">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div
            aria-label="Filter by category"
            className="flex flex-wrap gap-2"
            role="group"
          >
            {(["All", ...clothingCategories] as CategoryFilter[]).map((value) => (
              <button
                aria-pressed={category === value}
                className={`focus-ring min-h-10 border px-4 text-sm transition-colors ${
                  category === value
                    ? "border-[var(--foreground)] bg-[var(--foreground)] text-white"
                    : "border-[var(--line)] bg-white/50 text-[var(--muted)] hover:border-[var(--foreground)]"
                }`}
                key={value}
                onClick={() => setCategory(value)}
                type="button"
              >
                {value}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <SearchField
              label="Search clothing"
              onChange={setSearch}
              placeholder="Search name, brand, colour"
              value={search}
            />
            <label className="flex min-h-11 items-center gap-2 border border-[var(--line)] bg-white/60 px-3 text-xs text-[var(--muted)]">
              <span>Sort</span>
              <select
                aria-label="Sort clothing"
                className="focus-ring min-h-9 min-w-32 bg-transparent text-sm text-[var(--foreground)] outline-none"
                onChange={(event) => setSortMode(event.target.value as SortMode)}
                value={sortMode}
              >
                <option value="newest">Recently added</option>
                <option value="oldest">Oldest added</option>
                <option value="name">Name A–Z</option>
              </select>
            </label>
          </div>
        </div>
        <div className="mt-4 flex min-h-6 items-center justify-between text-xs text-[var(--muted)]">
          <p>
            {filteredItems.length}{" "}
            {filteredItems.length === 1 ? "piece" : "pieces"}
            {category !== "All" ? ` · ${category}` : ""}
            {search.trim() ? ` · matching “${search.trim()}”` : ""}
          </p>
          {category !== "All" || search ? (
            <button
              className="focus-ring underline underline-offset-4"
              onClick={() => {
                setCategory("All");
                setSearch("");
              }}
              type="button"
            >
              Clear filters
            </button>
          ) : null}
        </div>
      </section>

      {filteredItems.length ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 xl:grid-cols-5">
          {filteredItems.map((item, index) => (
            <ClothingCard
              item={item}
              key={item.id}
              priority={index === 0}
            />
          ))}
        </div>
      ) : items.length ? (
        <EmptyState
          description="Try a different search or category. Your clothes are still here."
          title="No pieces match those filters."
        />
      ) : (
        <EmptyState
          description="Upload a photo and choose its category to start building your digital wardrobe."
          title="Your wardrobe is looking a little empty."
          action={
            <ActionLink href="/app/wardrobe/new" icon="plus">
              Add clothing
            </ActionLink>
          }
        />
      )}
    </div>
  );
}
