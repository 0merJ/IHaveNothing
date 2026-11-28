import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnvironment } from "@/lib/supabase/env";
import { addSignedImageUrls } from "@/lib/wardrobe/server";
import type { ClothingRecord, WardrobeTag } from "@/lib/wardrobe/types";
import type {
  OutfitClothingItem,
  OutfitEditorData,
  OutfitPageData,
  OutfitSummary,
} from "@/lib/outfits/types";

const pageSize = 24;
const outfitClothingPageSize = 24;

type OutfitListRow = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  item_count: number;
  is_incomplete: boolean;
  total_count: number;
};

type OutfitItemLink = {
  outfit_id: string;
  clothing_item_id: string;
};

type OutfitTagLink = {
  outfit_id: string;
  tag_id: string;
};

type OutfitClothingRecord = Pick<
  ClothingRecord,
  | "id"
  | "user_id"
  | "name"
  | "category"
  | "subcategory"
  | "colour"
  | "brand"
  | "image_path"
  | "created_at"
> &
  Partial<Pick<ClothingRecord, "notes" | "updated_at">>;

function imageItem(
  item: Awaited<ReturnType<typeof addSignedImageUrls>>[number],
): OutfitClothingItem {
  return {
    id: item.id,
    name: item.name?.trim() || `${item.category} item`,
    category: item.category,
    subcategory: item.subcategory,
    colour: item.colour,
    brand: item.brand,
    image: item.image,
  };
}

export function getOutfitSetupMessage(): string | null {
  if (!getSupabaseEnvironment()) {
    return "Connect Supabase to create and manage saved outfits.";
  }
  return null;
}

async function getAuthenticatedOutfitClient() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    throw new Error(`Could not verify the outfit session: ${error.message}`);
  }
  if (!data.user) {
    redirect("/login");
  }
  return { supabase, userId: data.user.id };
}

async function getUserOutfitTags(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
): Promise<WardrobeTag[]> {
  const tags: WardrobeTag[] = [];

  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await supabase
      .from("tags")
      .select("id, name")
      .eq("user_id", userId)
      .eq("scope", "outfit")
      .order("name", { ascending: true })
      .range(offset, offset + 999);

    if (error) {
      throw new Error(`Could not load outfit tags: ${error.message}`);
    }

    const page = (data ?? []) as WardrobeTag[];
    tags.push(...page);
    if (page.length < 1000) {
      return tags;
    }
  }
}

async function getOutfitRelations(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  outfitIds: string[],
): Promise<{
  itemsByOutfitId: Map<string, OutfitClothingItem[]>;
  tagsByOutfitId: Map<string, WardrobeTag[]>;
}> {
  const itemsByOutfitId = new Map<string, OutfitClothingItem[]>();
  const tagsByOutfitId = new Map<string, WardrobeTag[]>();
  if (outfitIds.length === 0) {
    return { itemsByOutfitId, tagsByOutfitId };
  }

  const [itemLinksResult, tagLinksResult] = await Promise.all([
    supabase
      .from("outfit_items")
      .select("outfit_id, clothing_item_id")
      .eq("user_id", userId)
      .in("outfit_id", outfitIds)
      .order("outfit_id", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("outfit_tags")
      .select("outfit_id, tag_id")
      .eq("user_id", userId)
      .eq("scope", "outfit")
      .in("outfit_id", outfitIds)
      .order("outfit_id", { ascending: true })
      .order("tag_id", { ascending: true }),
  ]);

  if (itemLinksResult.error) {
    throw new Error(
      `Could not load outfit clothing links: ${itemLinksResult.error.message}`,
    );
  }
  if (tagLinksResult.error) {
    throw new Error(`Could not load outfit tag links: ${tagLinksResult.error.message}`);
  }

  const itemLinks = (itemLinksResult.data ?? []) as OutfitItemLink[];
  const tagLinks = (tagLinksResult.data ?? []) as OutfitTagLink[];
  const clothingIds = [...new Set(itemLinks.map((link) => link.clothing_item_id))];
  const tagIds = [...new Set(tagLinks.map((link) => link.tag_id))];

  const [clothingResult, tagsResult] = await Promise.all([
    clothingIds.length
      ? supabase
          .from("clothing_items")
          .select(
            "id, user_id, name, category, subcategory, colour, brand, notes, image_path, created_at, updated_at",
          )
          .eq("user_id", userId)
          .in("id", clothingIds)
      : Promise.resolve({ data: [], error: null }),
    tagIds.length
      ? supabase
          .from("tags")
          .select("id, name")
          .eq("user_id", userId)
          .eq("scope", "outfit")
          .in("id", tagIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (clothingResult.error) {
    throw new Error(`Could not load outfit clothing: ${clothingResult.error.message}`);
  }
  if (tagsResult.error) {
    throw new Error(`Could not load outfit tags: ${tagsResult.error.message}`);
  }

  const clothingRecords = (clothingResult.data ?? []) as OutfitClothingRecord[];
  const signedItems = await addSignedImageUrls(supabase, clothingRecords);
  const itemsById = new Map(signedItems.map((item) => [item.id, imageItem(item)]));
  const tagsById = new Map(
    ((tagsResult.data ?? []) as WardrobeTag[]).map((tag) => [tag.id, tag]),
  );

  for (const link of itemLinks) {
    const item = itemsById.get(link.clothing_item_id);
    if (!item) {
      continue;
    }
    const items = itemsByOutfitId.get(link.outfit_id) ?? [];
    items.push(item);
    itemsByOutfitId.set(link.outfit_id, items);
  }

  for (const link of tagLinks) {
    const tag = tagsById.get(link.tag_id);
    if (!tag) {
      continue;
    }
    const tags = tagsByOutfitId.get(link.outfit_id) ?? [];
    tags.push(tag);
    tagsByOutfitId.set(link.outfit_id, tags);
  }

  return { itemsByOutfitId, tagsByOutfitId };
}

export async function getOutfitPageData({
  query = "",
  tagIds = [],
  sort = "recent",
  offset = 0,
}: {
  query?: string;
  tagIds?: string[];
  sort?: "recent" | "name";
  offset?: number;
} = {}): Promise<OutfitPageData> {
  const { supabase, userId } = await getAuthenticatedOutfitClient();
  const [outfitResult, tags] = await Promise.all([
    supabase.rpc("list_user_outfits", {
      p_query: query.trim() || null,
      p_tag_ids: tagIds,
      p_sort: sort,
      p_limit: pageSize,
      p_offset: offset,
    }),
    getUserOutfitTags(supabase, userId),
  ]);

  if (outfitResult.error) {
    throw new Error(`Could not load outfits: ${outfitResult.error.message}`);
  }

  const rows = (outfitResult.data ?? []) as OutfitListRow[];
  const totalCount = rows[0]?.total_count ?? 0;
  const relations = await getOutfitRelations(
    supabase,
    userId,
    rows.map((row) => row.id),
  );

  const outfits: OutfitSummary[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    created_at: row.created_at,
    updated_at: row.updated_at,
    item_count: row.item_count,
    is_incomplete: row.is_incomplete,
    items: (relations.itemsByOutfitId.get(row.id) ?? []).slice(0, 3),
    tags: relations.tagsByOutfitId.get(row.id) ?? [],
  }));

  return {
    outfits,
    totalCount,
    offset,
    pageSize,
    hasMore: offset + outfits.length < totalCount,
    tags,
  };
}

export async function searchOutfitClothingOptions(
  supabase: Awaited<ReturnType<typeof createClient>>,
  {
    query = "",
    category = "",
    offset = 0,
  }: {
    query?: string;
    category?: string;
    offset?: number;
  },
): Promise<{ items: OutfitClothingItem[]; hasMore: boolean }> {
  const { data, error } = await supabase.rpc("search_user_clothing_for_outfit", {
    p_query: query.trim() || null,
    p_category: category || null,
    p_limit: outfitClothingPageSize + 1,
    p_offset: offset,
  });

  if (error) {
    throw new Error(`Could not search wardrobe clothing: ${error.message}`);
  }

  const rows = (data ?? []) as OutfitClothingRecord[];
  const hasMore = rows.length > outfitClothingPageSize;
  const signedItems = await addSignedImageUrls(
    supabase,
    rows.slice(0, outfitClothingPageSize),
  );
  return { items: signedItems.map(imageItem), hasMore };
}

export async function getOutfitDetailData(
  outfitId: string,
): Promise<{ outfit: OutfitSummary | null }> {
  const { supabase, userId } = await getAuthenticatedOutfitClient();
  const outfitResult = await supabase
    .from("outfits")
    .select("id, user_id, name, description, created_at, updated_at")
    .eq("user_id", userId)
    .eq("id", outfitId)
    .maybeSingle();

  if (outfitResult.error) {
    throw new Error(`Could not load outfit details: ${outfitResult.error.message}`);
  }
  if (!outfitResult.data) {
    return { outfit: null };
  }

  const row = outfitResult.data;
  const relations = await getOutfitRelations(supabase, userId, [outfitId]);
  const items = relations.itemsByOutfitId.get(outfitId) ?? [];
  const tags = relations.tagsByOutfitId.get(outfitId) ?? [];

  return {
    outfit: {
      id: row.id,
      name: row.name,
      description: row.description,
      created_at: row.created_at,
      updated_at: row.updated_at,
      item_count: items.length,
      is_incomplete: items.length === 0,
      items,
      tags,
    },
  };
}

export async function getOutfitEditorData({
  outfitId,
  preselectedItemId,
}: {
  outfitId?: string;
  preselectedItemId?: string;
} = {}): Promise<OutfitEditorData> {
  const { supabase, userId } = await getAuthenticatedOutfitClient();
  const [availableTags, outfitResult] = await Promise.all([
    getUserOutfitTags(supabase, userId),
    outfitId
      ? supabase
          .from("outfits")
          .select("id, user_id, name, description, created_at, updated_at")
          .eq("user_id", userId)
          .eq("id", outfitId)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);

  if (outfitResult.error) {
    throw new Error(`Could not load outfit for editing: ${outfitResult.error.message}`);
  }
  if (outfitId && !outfitResult.data) {
    return {
      outfit: null,
      selectedItems: [],
      selectedTagIds: [],
      tags: availableTags,
      outfitNotFound: true,
      preselectedItemNotFound: false,
    };
  }

  let outfit: OutfitEditorData["outfit"] = null;
  let selectedItems: OutfitClothingItem[] = [];
  let selectedTagIds: string[] = [];
  if (outfitResult.data) {
    outfit = {
      id: outfitResult.data.id,
      name: outfitResult.data.name,
      description: outfitResult.data.description ?? "",
    };
    const relations = await getOutfitRelations(supabase, userId, [outfitResult.data.id]);
    selectedItems = relations.itemsByOutfitId.get(outfitResult.data.id) ?? [];
    selectedTagIds = (relations.tagsByOutfitId.get(outfitResult.data.id) ?? []).map(
      (tag) => tag.id,
    );
  } else if (preselectedItemId) {
    const { data, error } = await supabase
      .from("clothing_items")
      .select(
        "id, user_id, name, category, subcategory, colour, brand, notes, image_path, created_at, updated_at",
      )
      .eq("user_id", userId)
      .eq("id", preselectedItemId)
      .maybeSingle();

    if (error) {
      throw new Error(`Could not load selected wardrobe item: ${error.message}`);
    }
    if (data) {
      const signed = await addSignedImageUrls(supabase, [data as OutfitClothingRecord]);
      selectedItems = signed.map(imageItem);
    }
  }

  return {
    outfit,
    selectedItems,
    selectedTagIds,
    tags: availableTags,
    preselectedItemNotFound: Boolean(preselectedItemId && !selectedItems.length),
  };
}
