export function filterWardrobeItems(items, filters) {
  const query = filters.search.trim().toLowerCase();
  const selectedTags = new Set(filters.tagIds);

  return items
    .filter(
      (item) =>
        filters.category === "All" || item.category === filters.category,
    )
    .filter(
      (item) =>
        selectedTags.size === 0 ||
        item.tags.some((tag) => selectedTags.has(tag.id)),
    )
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
      if (filters.sortMode === "name") {
        return (first.name ?? first.category).localeCompare(
          second.name ?? second.category,
        );
      }
      const order =
        new Date(second.created_at).getTime() -
        new Date(first.created_at).getTime();
      return filters.sortMode === "newest" ? order : -order;
    });
}
