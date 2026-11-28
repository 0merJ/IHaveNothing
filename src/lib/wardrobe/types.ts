export const clothingCategories = [
  "Tops",
  "Bottoms",
  "Outerwear",
  "Shoes",
  "Accessories",
] as const;

export type ClothingCategory = (typeof clothingCategories)[number];

export type WardrobeTag = {
  id: string;
  name: string;
};

export type ClothingRecord = {
  id: string;
  user_id: string;
  name: string | null;
  category: ClothingCategory;
  subcategory: string | null;
  colour: string | null;
  brand: string | null;
  notes: string | null;
  image_path: string;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export type ClothingView = Omit<
  ClothingRecord,
  "user_id" | "image_path" | "metadata"
> & {
  image: string;
  tags: WardrobeTag[];
};

export type ClothingCardItem = Pick<
  ClothingView,
  "id" | "name" | "category" | "subcategory" | "colour" | "image"
>;
