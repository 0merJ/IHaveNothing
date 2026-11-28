export function filterWardrobeItems<T extends {
  name: string | null;
  category: string;
  subcategory: string | null;
  brand: string | null;
  colour: string | null;
  notes: string | null;
  created_at: string;
  tags: { id: string }[];
}>(
  items: readonly T[],
  filters: {
    category: string;
    search: string;
    tagIds: readonly string[];
    sortMode: "newest" | "oldest" | "name";
  },
): T[];
