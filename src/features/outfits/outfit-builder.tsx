"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ActionButton,
  EmptyState,
  Icon,
  ImageFrame,
  PageHeading,
  TagChip,
} from "@/components/wardrobe-ui";
import { TagManager } from "@/features/wardrobe/tag-manager";
import { clothingCategories, type ClothingCategory, type WardrobeTag } from "@/lib/wardrobe/types";
import type { OutfitClothingItem } from "@/lib/outfits/types";

type CategoryFilter = "All" | ClothingCategory;
type ClothingResponse = {
  items?: OutfitClothingItem[];
  hasMore?: boolean;
  error?: string;
};

async function loadClothingOptions({
  query,
  category,
  offset,
}: {
  query: string;
  category: CategoryFilter;
  offset: number;
}): Promise<ClothingResponse> {
  const params = new URLSearchParams({ q: query, offset: String(offset) });
  if (category !== "All") params.set("category", category);
  const response = await fetch(`/api/outfits/clothing?${params.toString()}`);
  const result = (await response.json()) as ClothingResponse;
  if (!response.ok) {
    throw new Error(result.error ?? "Wardrobe items could not be loaded.");
  }
  return result;
}

export function OutfitBuilder({
  mode,
  cancelHref,
  outfitId,
  initialName,
  initialDescription,
  initialItems,
  initialTags,
  initialSelectedTagIds,
  preselectedItemNotFound = false,
}: {
  mode: "create" | "edit";
  cancelHref: string;
  outfitId: string | null;
  initialName: string;
  initialDescription: string;
  initialItems: OutfitClothingItem[];
  initialTags: WardrobeTag[];
  initialSelectedTagIds: string[];
  preselectedItemNotFound?: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [selectedItems, setSelectedItems] = useState(initialItems);
  const [tags, setTags] = useState(initialTags);
  const [selectedTagIds, setSelectedTagIds] = useState(initialSelectedTagIds);
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [query, setQuery] = useState("");
  const [availableItems, setAvailableItems] = useState<OutfitClothingItem[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [nextOffset, setNextOffset] = useState(0);
  const [isLoadingItems, setIsLoadingItems] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [clothingError, setClothingError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const latestFilters = useRef({ query, category });

  useEffect(() => {
    latestFilters.current = { query, category };
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setIsLoadingItems(true);
      setIsLoadingMore(false);
      setClothingError(null);
      try {
        const result = await loadClothingOptions({ query, category, offset: 0 });
        if (controller.signal.aborted) return;
        setAvailableItems(result.items ?? []);
        setHasMore(Boolean(result.hasMore));
        setNextOffset(result.items?.length ?? 0);
      } catch (error) {
        if (controller.signal.aborted) return;
        setAvailableItems([]);
        setHasMore(false);
        setClothingError(
          error instanceof Error
            ? error.message
            : "Wardrobe items could not be loaded.",
        );
      } finally {
        if (!controller.signal.aborted) setIsLoadingItems(false);
      }
    }, query ? 250 : 0);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [category, query]);

  const selectedIds = new Set(selectedItems.map((item) => item.id));

  function toggleItem(item: OutfitClothingItem) {
    if (selectedIds.has(item.id)) {
      setSelectedItems((current) => current.filter((selected) => selected.id !== item.id));
      setSaveError(null);
      return;
    }
    if (selectedItems.length >= 500) {
      setSaveError("An outfit can contain up to 500 clothing items.");
      return;
    }
    setSelectedItems((current) => [...current, item]);
    setSaveError(null);
  }

  async function loadMoreItems() {
    const requestedFilters = { query, category };
    setIsLoadingMore(true);
    setClothingError(null);
    try {
      const result = await loadClothingOptions({
        ...requestedFilters,
        offset: nextOffset,
      });
      if (
        latestFilters.current.query !== requestedFilters.query ||
        latestFilters.current.category !== requestedFilters.category
      ) {
        return;
      }
      setAvailableItems((current) => [...current, ...(result.items ?? [])]);
      setHasMore(Boolean(result.hasMore));
      setNextOffset((current) => current + (result.items?.length ?? 0));
    } catch (error) {
      setClothingError(
        error instanceof Error
          ? error.message
          : "More wardrobe items could not be loaded.",
      );
    } finally {
      setIsLoadingMore(false);
    }
  }

  async function saveOutfit() {
    if (mode === "edit" && !outfitId) {
      setSaveError("This outfit could not be identified. Reload the page and try again.");
      return;
    }
    setSaveError(null);
    setIsSaving(true);
    try {
      const response = await fetch(
        mode === "edit" && outfitId ? `/api/outfits/${outfitId}` : "/api/outfits",
        {
          method: mode === "edit" ? "PATCH" : "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            name,
            description,
            clothingItemIds: selectedItems.map((item) => item.id),
            tagIds: selectedTagIds,
          }),
        },
      );
      const result = (await response.json()) as { id?: string; error?: string };
      if (!response.ok || !result.id) {
        throw new Error(result.error ?? "The outfit could not be saved.");
      }
      router.push(`/app/outfits/${result.id}`);
      router.refresh();
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : "The outfit could not be saved.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <Link
        className="focus-ring mb-7 inline-flex items-center gap-2 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
        href={cancelHref}
      >
        <Icon name="arrow-left" size={15} /> Cancel and go back
      </Link>
      <PageHeading
        eyebrow={mode === "edit" ? "Change it up" : "Put your pieces together"}
        title={mode === "edit" ? "Edit this outfit" : "Create an outfit"}
        description="Choose the pieces that feel right together. There are no rules."
      />

      <div className="grid gap-9 xl:grid-cols-[minmax(0,1fr)_350px]">
        <div className="min-w-0">
          <section className="grid gap-4 border-b border-[var(--line)] pb-7 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium">
              Outfit name
              <input
                autoComplete="off"
                className="focus-ring min-h-12 border border-[var(--line)] bg-white/70 px-4 font-normal outline-none"
                maxLength={100}
                onChange={(event) => setName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void saveOutfit();
                  }
                }}
                placeholder="Something you'll remember"
                required
                value={name}
              />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Description <span className="font-normal text-[var(--muted)]">Optional</span>
              <textarea
                className="focus-ring min-h-12 resize-y border border-[var(--line)] bg-white/70 px-4 py-3 font-normal outline-none"
                maxLength={2000}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="A note about this combination"
                rows={2}
                value={description}
              />
            </label>
          </section>

          <section className="py-7">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-1 text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
                  Select from your wardrobe
                </p>
                <h2 className="display-font text-3xl tracking-[-0.035em]">
                  {selectedItems.length} {selectedItems.length === 1 ? "piece" : "pieces"} selected
                </h2>
              </div>
              <label className="relative block w-full sm:max-w-xs">
                <span className="sr-only">Search clothing items</span>
                <Icon
                  className="absolute top-1/2 left-3 -translate-y-1/2 text-[var(--muted)]"
                  name="search"
                  size={17}
                />
                <input
                  className="focus-ring min-h-11 w-full border border-[var(--line)] bg-white/60 pr-4 pl-10 text-sm outline-none"
                  maxLength={100}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search your clothes"
                  type="search"
                  value={query}
                />
              </label>
            </div>

            <div
              aria-label="Filter clothing by category"
              className="mb-5 flex flex-wrap gap-2"
              role="group"
            >
              {(["All", ...clothingCategories] as CategoryFilter[]).map((value) => (
                <TagChip
                  key={value}
                  onClick={() => setCategory(value)}
                  selected={category === value}
                >
                  {value}
                </TagChip>
              ))}
            </div>

            {preselectedItemNotFound ? (
              <p className="mb-4 border border-[var(--line)] bg-white/60 px-4 py-3 text-sm text-[var(--muted)]" role="status">
                The requested wardrobe item is unavailable; choose another item below.
              </p>
            ) : null}
            {clothingError ? (
              <p className="mb-4 text-sm text-red-800" role="alert">
                {clothingError}
              </p>
            ) : null}
            {isLoadingItems ? (
              <p className="py-8 text-center text-sm text-[var(--muted)]" role="status">
                Loading wardrobe items…
              </p>
            ) : availableItems.length ? (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {availableItems.map((item) => {
                    const selected = selectedIds.has(item.id);
                    return (
                      <button
                        aria-pressed={selected}
                        className={`focus-ring group relative text-left ${
                          selected ? "outline-2 outline-offset-2 outline-[var(--accent)]" : ""
                        }`}
                        key={item.id}
                        onClick={() => toggleItem(item)}
                        type="button"
                      >
                        <ImageFrame
                          alt={item.name}
                          className="aspect-[4/5]"
                          src={item.image}
                        />
                        <span
                          className={`absolute top-2 right-2 flex h-7 w-7 items-center justify-center border ${
                            selected
                              ? "border-[var(--foreground)] bg-[var(--foreground)] text-white"
                              : "border-[var(--line)] bg-[var(--background)] text-transparent"
                          }`}
                        >
                          <Icon name="check" size={15} />
                        </span>
                        <span className="mt-2 block truncate text-xs font-medium">
                          {item.name}
                        </span>
                        <span className="mt-1 block text-[0.65rem] text-[var(--muted)]">
                          {item.category}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {hasMore ? (
                  <div className="mt-5 flex justify-center">
                    <ActionButton
                      disabled={isLoadingMore}
                      onClick={() => void loadMoreItems()}
                      variant="secondary"
                    >
                      {isLoadingMore ? "Loading…" : "Load more clothing"}
                    </ActionButton>
                  </div>
                ) : null}
              </>
            ) : (
              <EmptyState
                description="Try another search or category, or add clothing to your wardrobe first."
                title="No clothing found."
              />
            )}
          </section>

          <section className="border-t border-[var(--line)] py-7">
            <p className="mb-1 text-[0.65rem] font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
              Optional
            </p>
            <h2 className="display-font text-3xl tracking-[-0.035em]">
              Add a little context
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Tags are just for finding this combination later.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <TagChip
                  key={tag.id}
                  onClick={() =>
                    {
                      if (selectedTagIds.includes(tag.id)) {
                        setSelectedTagIds((current) =>
                          current.filter((id) => id !== tag.id),
                        );
                        setSaveError(null);
                      } else if (selectedTagIds.length >= 100) {
                        setSaveError("An outfit can have up to 100 tags.");
                      } else {
                        setSelectedTagIds((current) => [...current, tag.id]);
                        setSaveError(null);
                      }
                    }
                  }
                  selected={selectedTagIds.includes(tag.id)}
                >
                  {tag.name}
                </TagChip>
              ))}
              <TagManager
                apiBase="/api/outfits/tags"
                initialTags={tags}
                onTagsChanged={(nextTags) => {
                  setTags(nextTags);
                  setSelectedTagIds((current) =>
                    current.filter((id) => nextTags.some((tag) => tag.id === id)),
                  );
                }}
                tagKind="outfit"
              />
            </div>
          </section>
        </div>

        <aside className="h-fit border border-[var(--line)] bg-white/40 p-4 xl:sticky xl:top-8">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="mb-1 text-[0.62rem] font-semibold tracking-[0.17em] text-[var(--accent)] uppercase">
                Live preview
              </p>
              <h2 className="display-font text-2xl tracking-[-0.03em]">
                {name.trim() || "Your outfit"}
              </h2>
            </div>
            <span className="text-xs text-[var(--muted)]">
              {selectedItems.length} {selectedItems.length === 1 ? "piece" : "pieces"}
            </span>
          </div>
          {selectedItems.length ? (
            <div className="grid grid-cols-2 gap-1">
              {selectedItems.slice(0, 4).map((item) => (
                <ImageFrame
                  alt={item.name}
                  className="aspect-[4/5]"
                  key={item.id}
                  sizes="160px"
                  src={item.image}
                />
              ))}
            </div>
          ) : (
            <div className="flex aspect-square flex-col items-center justify-center border border-dashed border-[var(--line)] px-6 text-center">
              <Icon name="outfit" size={24} />
              <p className="mt-3 text-sm font-medium">Start with a piece</p>
              <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                You can also save this outfit empty and add pieces later.
              </p>
            </div>
          )}
          {selectedItems.length > 4 ? (
            <p className="mt-2 text-center text-xs text-[var(--muted)]">
              and {selectedItems.length - 4} more
            </p>
          ) : null}
          <ul className="mt-4 divide-y divide-[var(--line)]">
            {selectedItems.map((item) => (
              <li
                className="flex items-center justify-between gap-3 py-2 text-xs"
                key={item.id}
              >
                <span className="truncate">{item.name}</span>
                <button
                  aria-label={`Remove ${item.name}`}
                  className="focus-ring inline-flex h-8 w-8 shrink-0 items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)]"
                  onClick={() => toggleItem(item)}
                  type="button"
                >
                  <Icon name="close" size={15} />
                </button>
              </li>
            ))}
          </ul>
          {saveError ? (
            <p className="mt-4 text-sm text-red-800" role="alert">
              {saveError}
            </p>
          ) : null}
          <div className="mt-5 grid gap-2">
            <ActionButton
              disabled={isSaving || !name.trim()}
              onClick={() => void saveOutfit()}
              type="button"
            >
              {isSaving
                ? "Saving…"
                : mode === "edit"
                  ? "Save changes"
                  : "Save outfit"}
            </ActionButton>
            <Link
              className="focus-ring inline-flex min-h-10 items-center justify-center text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
              href={cancelHref}
            >
              Cancel
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
