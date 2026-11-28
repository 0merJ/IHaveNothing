import "server-only";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabaseEnvironment } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import {
  canRemoveUnreferencedImage,
  formatSafeCleanupError,
} from "@/lib/wardrobe/cleanup-safety.mjs";
import type {
  ClothingRecord,
  ClothingView,
  WardrobeTag,
} from "@/lib/wardrobe/types";

const bucketName = "wardrobe-images";
const signedUrlLifetimeSeconds = 60 * 60;
const signedUrlBatchSize = 100;
const cleanupBatchSize = 25;
const accountCleanupBatchSize = 5;
const removalBatchSize = 100;
const maximumFolderDepth = 32;

async function removeStorageDirectory(
  admin: ReturnType<typeof createAdminClient>,
  prefix: string,
  depth = 0,
): Promise<void> {
  if (depth > maximumFolderDepth) {
    throw new Error("User storage path exceeds the supported nesting depth.");
  }

  while (true) {
    const { data, error } = await admin.storage
      .from(bucketName)
      .list(prefix, { limit: 100, offset: 0 });

    if (error) {
      throw error;
    }

    if (data.length === 0) {
      return;
    }

    const files: string[] = [];
    const folders: string[] = [];
    for (const entry of data) {
      const path = `${prefix}/${entry.name}`;
      if (entry.id) {
        files.push(path);
      } else {
        folders.push(path);
      }
    }

    for (const folder of folders) {
      await removeStorageDirectory(admin, folder, depth + 1);
    }

    for (let index = 0; index < files.length; index += removalBatchSize) {
      const { error: removalError } = await admin.storage
        .from(bucketName)
        .remove(files.slice(index, index + removalBatchSize));

      if (removalError) {
        throw removalError;
      }
    }
  }
}

export async function removeUserStorageFiles(
  admin: ReturnType<typeof createAdminClient>,
  userId: string,
): Promise<void> {
  await removeStorageDirectory(admin, userId);
}

export function getWardrobeSetupMessage(): string | null {
  if (!getSupabaseEnvironment()) {
    return "Connect Supabase and configure the server-only secret API key to manage wardrobe items. See the setup instructions in the README.";
  }
  if (!process.env.SUPABASE_SECRET_KEY) {
    return "Add SUPABASE_SECRET_KEY to the server environment to enable secure image uploads and cleanup.";
  }
  return null;
}

export async function processPendingStorageCleanup(
  userId: string,
): Promise<void> {
  const admin = createAdminClient();
  const { data: jobs, error: jobsError } = await admin
    .from("wardrobe_storage_cleanup_jobs")
    .select("id, object_path")
    .eq("user_id", userId)
    .order("created_at", { ascending: true })
    .limit(cleanupBatchSize);

  if (jobsError) {
    throw new Error(`Could not load queued image cleanup jobs: ${jobsError.message}`);
  }

  for (const job of jobs ?? []) {
    const { count, error: referenceError } = await admin
      .from("clothing_items")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("image_path", job.object_path);

    if (referenceError) {
      console.error(
        "Wardrobe image references could not be checked before cleanup:",
        formatSafeCleanupError(referenceError),
      );
      continue;
    }
    if (!canRemoveUnreferencedImage(referenceError, count)) {
      console.error(
        "Wardrobe image reference count was not confirmed as zero; the image remains queued.",
      );
      continue;
    }

    let removalError: string | null = null;
    try {
      const { error } = await admin.storage
        .from(bucketName)
        .remove([job.object_path]);
      removalError = error?.message ?? null;
    } catch (error) {
      removalError =
        error instanceof Error ? error.message : "Unknown storage cleanup error.";
    }

    if (removalError) {
      console.error("Wardrobe image cleanup remains queued:", removalError);
      continue;
    }

    let jobError: string | null = null;
    try {
      const { error } = await admin
        .from("wardrobe_storage_cleanup_jobs")
        .delete()
        .eq("id", job.id)
        .eq("user_id", userId);
      jobError = error?.message ?? null;
    } catch (error) {
      jobError =
        error instanceof Error ? error.message : "Unknown cleanup queue error.";
    }

    if (jobError) {
      console.error("Wardrobe image cleanup job could not be cleared:", jobError);
    }
  }
}

export async function processPendingAccountStorageCleanup(): Promise<void> {
  const admin = createAdminClient();
  const { data: jobs, error: jobsError } = await admin
    .from("account_storage_cleanup_jobs")
    .select("user_id")
    .order("created_at", { ascending: true })
    .limit(accountCleanupBatchSize);

  if (jobsError) {
    throw new Error(`Could not load queued account storage cleanup jobs: ${jobsError.message}`);
  }

  for (const job of jobs ?? []) {
    const { data, error: authError } = await admin.auth.admin.getUserById(
      job.user_id,
    );
    if (!authError && data.user) {
      continue;
    }
    if (authError && authError.status !== 404) {
      console.error(
        "Account cleanup could not confirm account deletion:",
        authError.message,
      );
      continue;
    }

    try {
      await removeUserStorageFiles(admin, job.user_id);
    } catch (error) {
      console.error("Queued account image cleanup remains pending:", error);
      continue;
    }

    const { error: removalError } = await admin
      .from("account_storage_cleanup_jobs")
      .delete()
      .eq("user_id", job.user_id);

    if (removalError) {
      console.error(
        "Completed account image cleanup job could not be cleared:",
        removalError.message,
      );
    }
  }
}

async function getAuthenticatedWardrobeClient() {
  const setupMessage = getWardrobeSetupMessage();
  if (setupMessage) {
    throw new Error(setupMessage);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    throw new Error(`Could not verify the wardrobe session: ${error.message}`);
  }
  if (!data.user) {
    redirect("/login");
  }

  await processPendingAccountStorageCleanup();
  await processPendingStorageCleanup(data.user.id);
  return { supabase, userId: data.user.id };
}

export async function addSignedImageUrls(
  supabase: Awaited<ReturnType<typeof createClient>>,
  records: (
    Pick<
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
      Partial<Pick<ClothingRecord, "notes" | "updated_at">>
  )[],
  tagsByItemId: ReadonlyMap<string, WardrobeTag[]> = new Map(),
): Promise<ClothingView[]> {
  const signedUrls = new Map<string, string>();

  for (let offset = 0; offset < records.length; offset += signedUrlBatchSize) {
    const batch = records.slice(offset, offset + signedUrlBatchSize);
    const { data, error } = await supabase.storage
      .from(bucketName)
      .createSignedUrls(
        batch.map((record) => record.image_path),
        signedUrlLifetimeSeconds,
      );

    if (error) {
      throw new Error(`Could not sign wardrobe image URLs: ${error.message}`);
    }

    for (const [index, result] of (data ?? []).entries()) {
      if (result.error || !result.signedUrl || !result.path) {
        throw new Error(
          `Could not sign wardrobe image URL for ${batch[index]?.id ?? "an item"}: ${result.error ?? "missing signed URL"}`,
        );
      }
      signedUrls.set(result.path, result.signedUrl);
    }
  }

  return records.map((record) => {
    const image = signedUrls.get(record.image_path);
    if (!image) {
      throw new Error(`Missing signed wardrobe image URL for item ${record.id}.`);
    }
    return {
      id: record.id,
      name: record.name,
      category: record.category,
      subcategory: record.subcategory,
      colour: record.colour,
      brand: record.brand,
      notes: record.notes ?? null,
      created_at: record.created_at,
      updated_at: record.updated_at ?? record.created_at,
      image,
      tags: tagsByItemId.get(record.id) ?? [],
    };
  });
}

async function getAllClothingRecords(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
): Promise<ClothingRecord[]> {
  const records: ClothingRecord[] = [];
  const pageSize = 1000;

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase
      .from("clothing_items")
      .select(
        "id, user_id, name, category, subcategory, colour, brand, notes, image_path, metadata, created_at, updated_at",
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(offset, offset + pageSize - 1);

    if (error) {
      throw new Error(`Could not load wardrobe items: ${error.message}`);
    }

    const page = (data ?? []) as ClothingRecord[];
    records.push(...page);
    if (page.length < pageSize) {
      return records;
    }
  }
}

async function getUserClothingTags(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
): Promise<WardrobeTag[]> {
  const tags: WardrobeTag[] = [];
  const pageSize = 1000;

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase
      .from("tags")
      .select("id, name")
      .eq("user_id", userId)
      .eq("scope", "clothing")
      .order("name", { ascending: true })
      .range(offset, offset + pageSize - 1);

    if (error) {
      throw new Error(`Could not load clothing tags: ${error.message}`);
    }

    const page = (data ?? []) as WardrobeTag[];
    tags.push(...page);
    if (page.length < pageSize) {
      return tags;
    }
  }
}

async function getClothingTagAssignments(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  itemIds?: string[],
): Promise<{ clothing_item_id: string; tag_id: string }[]> {
  if (itemIds && itemIds.length === 0) {
    return [];
  }

  const assignments: { clothing_item_id: string; tag_id: string }[] = [];
  const pageSize = 1000;

  for (let offset = 0; ; offset += pageSize) {
    let query = supabase
      .from("clothing_item_tags")
      .select("clothing_item_id, tag_id")
      .eq("user_id", userId)
      .eq("scope", "clothing")
      .order("clothing_item_id", { ascending: true })
      .order("tag_id", { ascending: true })
      .range(offset, offset + pageSize - 1);

    if (itemIds) {
      query = query.in("clothing_item_id", itemIds);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(`Could not load clothing tag assignments: ${error.message}`);
    }

    const page = (data ?? []) as {
      clothing_item_id: string;
      tag_id: string;
    }[];
    assignments.push(...page);
    if (page.length < pageSize) {
      return assignments;
    }
  }
}

function mapClothingTags(
  assignments: { clothing_item_id: string; tag_id: string }[],
  tags: WardrobeTag[],
): Map<string, WardrobeTag[]> {
  const tagsById = new Map(tags.map((tag) => [tag.id, tag]));
  const tagsByItemId = new Map<string, WardrobeTag[]>();

  for (const assignment of assignments) {
    const tag = tagsById.get(assignment.tag_id);
    if (!tag) {
      continue;
    }
    const itemTags = tagsByItemId.get(assignment.clothing_item_id) ?? [];
    itemTags.push(tag);
    tagsByItemId.set(assignment.clothing_item_id, itemTags);
  }

  return tagsByItemId;
}

export async function getWardrobePageData(): Promise<{
  items: ClothingView[];
  tags: WardrobeTag[];
}> {
  const { supabase, userId } = await getAuthenticatedWardrobeClient();
  const [records, tags, assignments] = await Promise.all([
    getAllClothingRecords(supabase, userId),
    getUserClothingTags(supabase, userId),
    getClothingTagAssignments(supabase, userId),
  ]);
  return {
    items: await addSignedImageUrls(
      supabase,
      records,
      mapClothingTags(assignments, tags),
    ),
    tags,
  };
}

export async function getWardrobeTags(): Promise<{
  tags: WardrobeTag[] | null;
  error: string | null;
}> {
  const { supabase, userId } = await getAuthenticatedWardrobeClient();
  try {
    return {
      tags: await getUserClothingTags(supabase, userId),
      error: null,
    };
  } catch (error) {
    return {
      tags: null,
      error:
        error instanceof Error
          ? error.message
          : "Could not load clothing tags.",
    };
  }
}

export async function getDashboardWardrobeData(): Promise<{
  itemCount: number;
  recentlyAdded: ClothingView[];
}> {
  const { supabase, userId } = await getAuthenticatedWardrobeClient();
  const { count, error: countError } = await supabase
    .from("clothing_items")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);

  if (countError) {
    throw new Error(`Could not count wardrobe items: ${countError.message}`);
  }

  const { data, error } = await supabase
    .from("clothing_items")
    .select(
      "id, user_id, name, category, subcategory, colour, brand, notes, image_path, metadata, created_at, updated_at",
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(8);

  if (error) {
    throw new Error(`Could not load recently added wardrobe items: ${error.message}`);
  }

  return {
    itemCount: count ?? 0,
    recentlyAdded: await addSignedImageUrls(
      supabase,
      (data ?? []) as ClothingRecord[],
    ),
  };
}

export async function getClothingItemDetails(itemId: string): Promise<{
  item: ClothingView | null;
  availableTags: WardrobeTag[];
  relatedOutfits: {
    id: string;
    name: string;
    item_count: number;
    is_incomplete: boolean;
  }[];
}> {
  const { supabase, userId } = await getAuthenticatedWardrobeClient();
  const { data, error } = await supabase
    .from("clothing_items")
    .select(
      "id, user_id, name, category, subcategory, colour, brand, notes, image_path, metadata, created_at, updated_at",
    )
    .eq("user_id", userId)
    .eq("id", itemId)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load clothing item: ${error.message}`);
  }
  if (!data) {
    return { item: null, availableTags: [], relatedOutfits: [] };
  }

  const [availableTags, assignments] = await Promise.all([
    getUserClothingTags(supabase, userId),
    getClothingTagAssignments(supabase, userId, [itemId]),
  ]);
  const itemTags = mapClothingTags(assignments, availableTags).get(itemId) ?? [];
  const item = (
    await addSignedImageUrls(
      supabase,
      [data as ClothingRecord],
      new Map([[itemId, itemTags]]),
    )
  )[0];
  if (!item) {
    throw new Error(`Could not prepare clothing item ${itemId}.`);
  }

  const { data: outfitItems, error: outfitItemsError } = await supabase
    .from("outfit_items")
    .select("outfit_id")
    .eq("user_id", userId)
    .eq("clothing_item_id", itemId);

  if (outfitItemsError) {
    throw new Error(
      `Could not load outfits associated with this item: ${outfitItemsError.message}`,
    );
  }

  const outfitIds = (outfitItems ?? []).map((row) => row.outfit_id as string);
  if (!outfitIds.length) {
    return { item, availableTags, relatedOutfits: [] };
  }

  const { data: outfits, error: outfitsError } = await supabase
    .from("outfit_summaries")
    .select("id, name, item_count, is_incomplete")
    .eq("user_id", userId)
    .in("id", outfitIds)
    .order("name", { ascending: true });

  if (outfitsError) {
    throw new Error(`Could not load associated outfit summaries: ${outfitsError.message}`);
  }

  return {
    item,
    availableTags,
    relatedOutfits: (outfits ?? []) as {
      id: string;
      name: string;
      item_count: number;
      is_incomplete: boolean;
    }[],
  };
}
