import type { ClothingView, WardrobeTag } from "@/lib/wardrobe/types";

export type OutfitClothingItem = Omit<
  Pick<
    ClothingView,
    "id" | "name" | "category" | "subcategory" | "colour" | "brand" | "image"
  >,
  "name"
> & { name: string };

export type OutfitSummary = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  item_count: number;
  is_incomplete: boolean;
  items: OutfitClothingItem[];
  tags: WardrobeTag[];
};

export type OutfitPageData = {
  outfits: OutfitSummary[];
  totalCount: number;
  offset: number;
  pageSize: number;
  hasMore: boolean;
  tags: WardrobeTag[];
};

export type OutfitEditorData = {
  outfit: {
    id: string;
    name: string;
    description: string;
  } | null;
  selectedItems: OutfitClothingItem[];
  selectedTagIds: string[];
  tags: WardrobeTag[];
  preselectedItemNotFound: boolean;
  outfitNotFound?: boolean;
};
