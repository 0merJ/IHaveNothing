"use client";

import { useState } from "react";
import {
  ActionButton,
  ActionLink,
  ClothingCard,
  EmptyState,
  Modal,
  PageHeading,
  SearchField,
} from "@/components/wardrobe-ui";
import { clothingCategories, clothingItems } from "@/lib/mock-wardrobe";
import type { ClothingCategory } from "@/lib/mock-wardrobe";

type CategoryFilter = "All" | ClothingCategory;
type SortMode = "newest" | "oldest" | "name";

export function WardrobePage() {
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [search, setSearch] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const availableTags = [...new Set(clothingItems.flatMap((item) => item.tags))].sort();

  const filteredItems = (() => {
    const query = search.trim().toLowerCase();
    return clothingItems
      .filter((item) => category === "All" || item.category === category)
      .filter(
        (item) =>
          !selectedTags.length ||
          selectedTags.some((tag) => item.tags.includes(tag)),
      )
      .filter(
        (item) =>
          !query ||
          [item.name, item.category, item.subcategory, item.brand, item.colour, ...item.tags]
            .join(" ")
            .toLowerCase()
            .includes(query),
      )
      .sort((first, second) => {
        if (sortMode === "name") {
          return first.name.localeCompare(second.name);
        }
        const order =
          new Date(second.addedAt).getTime() - new Date(first.addedAt).getTime();
        return sortMode === "newest" ? order : -order;
      });
  })();

  return (
    <div>
      <PageHeading
        eyebrow="The pieces you already own"
        title="My Wardrobe"
        description="A visual home for everything you love to wear."
        action={
          <>
            <ActionButton
              icon="plus"
              onClick={() => setShowAddDialog(true)}
              variant="secondary"
            >
              Add clothing
            </ActionButton>
            <ActionLink href="/app/outfits/new" icon="outfit">
              Create an outfit
            </ActionLink>
          </>
        }
      />

      <section aria-label="Wardrobe filters" className="mb-7">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            <button
              aria-pressed={category === "All"}
              className={`focus-ring min-h-10 border px-4 text-sm transition-colors ${
                category === "All"
                  ? "border-[var(--foreground)] bg-[var(--foreground)] text-white"
                  : "border-[var(--line)] bg-white/50 text-[var(--muted)] hover:border-[var(--foreground)]"
              }`}
              onClick={() => setCategory("All")}
              type="button"
            >
              All
            </button>
            {clothingCategories.map((value) => (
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
              placeholder="Search clothing"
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
        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by clothing tags">
          <span className="mr-1 text-xs text-[var(--muted)]">Tags</span>
          {availableTags.map((tag) => {
            const selected = selectedTags.includes(tag);
            return (
              <button
                aria-pressed={selected}
                className={`focus-ring inline-flex min-h-7 items-center border px-2.5 text-[0.68rem] tracking-wide transition-colors ${
                  selected
                    ? "border-[var(--foreground)] bg-[var(--foreground)] text-white"
                    : "border-[var(--line)] bg-white/50 text-[var(--muted)] hover:border-[var(--foreground)]"
                }`}
                key={tag}
                onClick={() =>
                  setSelectedTags((current) =>
                    selected
                      ? current.filter((value) => value !== tag)
                      : [...current, tag],
                  )
                }
                type="button"
              >
                {tag}
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex min-h-6 items-center justify-between text-xs text-[var(--muted)]">
          <p>
            {filteredItems.length} {filteredItems.length === 1 ? "piece" : "pieces"}
            {category !== "All" ? ` · ${category}` : ""}
            {selectedTags.length ? ` · ${selectedTags.join(", ")}` : ""}
            {search.trim() ? ` · matching “${search.trim()}”` : ""}
          </p>
          {category !== "All" || search || selectedTags.length ? (
            <button
              className="focus-ring underline underline-offset-4"
              onClick={() => {
                setCategory("All");
                setSearch("");
                setSelectedTags([]);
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
            <ClothingCard item={item} key={item.id} priority={index === 0} />
          ))}
        </div>
      ) : (
        <EmptyState
          description="Try a different search or category. Your clothes are still here."
          title="No pieces match those filters."
        />
      )}

      {showAddDialog ? (
        <Modal
          description="Clothing uploads and wardrobe changes are not connected in this preview. Nothing will be uploaded or saved."
          onClose={() => setShowAddDialog(false)}
          title="Add to your wardrobe"
        >
          <ActionButton
            onClick={() => setShowAddDialog(false)}
            variant="secondary"
          >
            Got it
          </ActionButton>
        </Modal>
      ) : null}
    </div>
  );
}
