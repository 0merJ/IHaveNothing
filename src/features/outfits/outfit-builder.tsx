"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import {
  ActionButton,
  EmptyState,
  Icon,
  ImageFrame,
  OutfitComposition,
  PageHeading,
  TagChip,
} from "@/components/wardrobe-ui";
import { useMockPreview } from "@/features/mock-preview-context";
import {
  clothingCategories,
  clothingItems,
  outfitTags,
} from "@/lib/mock-wardrobe";
import type { ClothingCategory } from "@/lib/mock-wardrobe";

type CategoryFilter = "All" | ClothingCategory;

export function OutfitBuilder({
  mode,
  cancelHref,
  initialName,
  initialDescription,
  initialItemIds,
  initialTags,
}: {
  mode: "create" | "edit";
  cancelHref: string;
  initialName: string;
  initialDescription: string;
  initialItemIds: string[];
  initialTags: string[];
}) {
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [selectedIds, setSelectedIds] = useState(initialItemIds);
  const [selectedTags, setSelectedTags] = useState(initialTags);
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [query, setQuery] = useState("");
  const { showNotice } = useMockPreview();

  const availableItems = useMemo(() => {
    const search = query.trim().toLowerCase();
    return clothingItems.filter((item) => {
      const matchesCategory = category === "All" || item.category === category;
      const matchesSearch =
        !search ||
        [item.name, item.category, item.subcategory, item.colour, item.brand]
          .join(" ")
          .toLowerCase()
          .includes(search);
      return matchesCategory && matchesSearch;
    });
  }, [category, query]);

  const toggleItem = (itemId: string) => {
    setSelectedIds((current) =>
      current.includes(itemId)
        ? current.filter((id) => id !== itemId)
        : [...current, itemId],
    );
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((current) =>
      current.includes(tag)
        ? current.filter((value) => value !== tag)
        : [...current, tag],
    );
  };

  const submitPreview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) {
      showNotice("Give this outfit a name before previewing it.");
      return;
    }
    if (!selectedIds.length) {
      showNotice("Choose at least one piece to build an outfit preview.");
      return;
    }
    showNotice(
      `${mode === "edit" ? "Edit" : "Create"} preview ready. This outfit has not been saved.`,
    );
  };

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

      <form className="grid gap-9 xl:grid-cols-[minmax(0,1fr)_350px]" onSubmit={submitPreview}>
        <div className="min-w-0">
          <section className="grid gap-4 border-b border-[var(--line)] pb-7 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-medium">
              Outfit name
              <input
                className="focus-ring min-h-12 border border-[var(--line)] bg-white/70 px-4 font-normal outline-none"
                maxLength={70}
                onChange={(event) => setName(event.target.value)}
                placeholder="Something you'll remember"
                value={name}
              />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Description <span className="font-normal text-[var(--muted)]">Optional</span>
              <input
                className="focus-ring min-h-12 border border-[var(--line)] bg-white/70 px-4 font-normal outline-none"
                maxLength={140}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="A note about this combination"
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
                  {selectedIds.length} {selectedIds.length === 1 ? "piece" : "pieces"} selected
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

            {availableItems.length ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {availableItems.map((item) => {
                  const selected = selectedIds.includes(item.id);
                  return (
                    <button
                      aria-pressed={selected}
                      className={`focus-ring group relative text-left ${
                        selected ? "outline-2 outline-offset-2 outline-[var(--accent)]" : ""
                      }`}
                      key={item.id}
                      onClick={() => toggleItem(item.id)}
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
            ) : (
              <EmptyState
                description="Try another search or category."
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
              {outfitTags.map((tag) => (
                <TagChip
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  selected={selectedTags.includes(tag)}
                >
                  {tag}
                </TagChip>
              ))}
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
              {selectedIds.length} {selectedIds.length === 1 ? "piece" : "pieces"}
            </span>
          </div>
          {selectedIds.length ? (
            <OutfitComposition
              aspectClass="aspect-[1/1]"
              itemIds={selectedIds}
            />
          ) : (
            <div className="flex aspect-square flex-col items-center justify-center border border-dashed border-[var(--line)] px-6 text-center">
              <Icon name="outfit" size={24} />
              <p className="mt-3 text-sm font-medium">Start with a piece</p>
              <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
                Select clothing to see your combination take shape.
              </p>
            </div>
          )}
          <ul className="mt-4 divide-y divide-[var(--line)]">
            {selectedIds.map((id) => {
              const item = clothingItems.find((candidate) => candidate.id === id);
              if (!item) return null;
              return (
                <li
                  className="flex items-center justify-between gap-3 py-2 text-xs"
                  key={item.id}
                >
                  <span className="truncate">{item.name}</span>
                  <button
                    aria-label={`Remove ${item.name}`}
                    className="focus-ring inline-flex h-8 w-8 shrink-0 items-center justify-center text-[var(--muted)] hover:text-[var(--foreground)]"
                    onClick={() => toggleItem(item.id)}
                    type="button"
                  >
                    <Icon name="close" size={15} />
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-5 grid gap-2">
            <ActionButton type="submit">
              {mode === "edit" ? "Preview changes" : "Preview outfit"}
            </ActionButton>
            <Link
              className="focus-ring inline-flex min-h-10 items-center justify-center text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
              href={cancelHref}
            >
              Cancel
            </Link>
          </div>
        </aside>
      </form>
    </div>
  );
}
