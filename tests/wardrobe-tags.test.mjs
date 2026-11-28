import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { filterWardrobeItems } from "../src/lib/wardrobe/filter-items.mjs";
import {
  isValidTagId,
  parseTagIds,
  validateTagName,
} from "../src/lib/wardrobe/tag-validation.mjs";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const [
  schema,
  migration,
  createRoute,
  updateRoute,
  tagApi,
  tagRoutes,
  mutations,
] =
  await Promise.all([
    read("supabase/migrations/20261128210000_wardrobe_schema.sql"),
    read("supabase/migrations/20261128225500_clothing_tag_mutations.sql"),
    read("src/app/api/wardrobe/route.ts"),
    read("src/app/api/wardrobe/[id]/route.ts"),
    read("src/lib/wardrobe/tag-api.ts"),
    read("src/app/api/wardrobe/tags/route.ts").then(async (collection) =>
      `${collection}\n${await read("src/app/api/wardrobe/tags/[id]/route.ts")}`,
    ),
    read("src/lib/wardrobe/mutations.ts"),
  ]);

test("tag names are trimmed, non-empty, control-free, and limited to 50 characters", () => {
  assert.deepEqual(validateTagName("  Summer  "), {
    name: "Summer",
    error: null,
  });
  assert.equal(validateTagName(" \t ").error, "Enter a tag name.");
  assert.equal(validateTagName("x".repeat(51)).name, null);
  assert.equal(validateTagName("work\nwear").name, null);
  assert.equal(validateTagName(null).name, null);
  assert.equal(validateTagName("  smart casual  ").name, "smart casual");
});

test("tag IDs are UUID-validated and duplicate selections are rejected", () => {
  const first = "00000000-0000-4000-8000-000000000001";
  const second = "00000000-0000-4000-8000-000000000002";
  assert.equal(isValidTagId(first), true);
  assert.equal(isValidTagId("not-a-uuid"), false);
  assert.deepEqual(parseTagIds([first, second]), {
    tagIds: [first, second],
    error: null,
  });
  assert.equal(parseTagIds([first, first]).tagIds, null);
  assert.equal(parseTagIds(["invalid"]).tagIds, null);
});

test("the existing schema enforces case-insensitive uniqueness, scope, RLS, and owner-safe cascades", () => {
  assert.match(schema, /name = btrim\(name\)/i);
  assert.match(schema, /char_length\(name\) between 1 and 50/i);
  assert.match(
    schema,
    /on public\.tags \(user_id, scope, lower\(name\)\)/i,
  );
  assert.match(schema, /create table public\.clothing_item_tags/i);
  assert.match(
    schema,
    /foreign key \(user_id, clothing_item_id\)[\s\S]*?references public\.clothing_items \(user_id, id\)[\s\S]*?on delete cascade/i,
  );
  assert.match(
    schema,
    /foreign key \(user_id, tag_id, scope\)[\s\S]*?references public\.tags \(user_id, id, scope\)[\s\S]*?on delete cascade/i,
  );
  assert.match(
    schema,
    /primary key \(user_id, clothing_item_id, tag_id\)/i,
  );
  assert.match(schema, /create policy "Users manage their tags"[\s\S]*?auth\.uid\(\).*?user_id/i);
  assert.match(
    schema,
    /create policy "Users manage their clothing item tags"[\s\S]*?auth\.uid\(\).*?user_id/i,
  );
  assert.match(
    schema,
    /create index clothing_item_tags_tag_item_idx\s+on public\.clothing_item_tags \(user_id, tag_id, clothing_item_id\)/i,
  );
});

test("tag assignment migration is invoker-scoped and wraps existing item mutations atomically", () => {
  assert.match(
    migration,
    /create function public\.replace_clothing_item_tags[\s\S]*?security invoker\s+set search_path = ''/i,
  );
  assert.match(migration, /auth\.uid\(\)/i);
  assert.match(migration, /tag\.user_id = v_user_id/i);
  assert.match(migration, /tag\.scope = 'clothing'/i);
  assert.match(
    migration,
    /create function public\.create_clothing_item_with_tags[\s\S]*?public\.create_clothing_item\(/i,
  );
  assert.match(
    migration,
    /create function public\.update_clothing_item_with_tags[\s\S]*?public\.update_clothing_item_with_image\(/i,
  );
  assert.match(migration, /revoke all on function public\.replace_clothing_item_tags[\s\S]*?from public, anon/i);
  assert.match(migration, /grant execute on function public\.replace_clothing_item_tags[\s\S]*?to authenticated/i);
  assert.match(
    migration,
    /delete from public\.clothing_item_tags[\s\S]*?insert into public\.clothing_item_tags/i,
  );
  assert.doesNotMatch(migration, /security definer/i);
});

test("clothing create and update validate tag IDs and use the atomic scoped RPCs", () => {
  assert.match(createRoute, /parseTagIds\(formData\.getAll\("tagIds"\)\)/);
  assert.match(updateRoute, /parseTagIds\(formData\.getAll\("tagIds"\)\)/);
  assert.match(createRoute, /validateOwnedClothingTagIds/);
  assert.match(updateRoute, /validateOwnedClothingTagIds/);
  assert.match(createRoute, /"create_clothing_item_with_tags"/);
  assert.match(updateRoute, /"update_clothing_item_with_tags"/);
  assert.match(tagApi, /getSupabaseEnvironment/);
  assert.doesNotMatch(tagApi, /createAdminClient|SUPABASE_SECRET_KEY/);
  assert.match(tagApi, /error\.code === "23505"[\s\S]*?status: 409/);
  assert.match(mutations, /\.from\("tags"\)[\s\S]*?\.eq\("user_id", userId\)[\s\S]*?\.eq\("scope", "clothing"\)/);
  assert.match(tagRoutes, /\.eq\("user_id", authenticated\.userId\)/);
  assert.match(tagRoutes, /\.eq\("scope", "clothing"\)/);
  assert.match(tagRoutes, /export async function POST/);
  assert.match(tagRoutes, /export async function PATCH/);
  assert.match(tagRoutes, /export async function DELETE/);
  assert.match(tagRoutes, /\.insert\(/);
  assert.match(tagRoutes, /\.update\(/);
  assert.match(tagRoutes, /\.delete\(/);
  assert.doesNotMatch(tagRoutes, /\.from\("clothing_items"\)/);
});

const items = [
  {
    id: "1",
    name: "Linen shirt",
    category: "Tops",
    subcategory: "Shirt",
    brand: "Field",
    colour: "Blue",
    notes: "summer weight",
    created_at: "2026-03-03T00:00:00Z",
    tags: [{ id: "summer", name: "Summer" }],
  },
  {
    id: "2",
    name: "Wool coat",
    category: "Outerwear",
    subcategory: "Coat",
    brand: "Field",
    colour: "Brown",
    notes: "warm",
    created_at: "2026-01-03T00:00:00Z",
    tags: [{ id: "winter", name: "Winter" }],
  },
  {
    id: "3",
    name: "Cotton tee",
    category: "Tops",
    subcategory: "T-shirt",
    brand: "Studio",
    colour: "White",
    notes: "everyday",
    created_at: "2026-02-03T00:00:00Z",
    tags: [
      { id: "summer", name: "Summer" },
      { id: "work", name: "Work" },
    ],
  },
];

test("tag filtering uses OR semantics and combines with category, search, and sort", () => {
  const anySelectedTag = filterWardrobeItems(items, {
    category: "All",
    search: "",
    tagIds: ["summer", "winter"],
    sortMode: "newest",
  });
  assert.deepEqual(anySelectedTag.map((item) => item.id), ["1", "3", "2"]);

  const combined = filterWardrobeItems(items, {
    category: "Tops",
    search: "field",
    tagIds: ["summer", "winter"],
    sortMode: "name",
  });
  assert.deepEqual(combined.map((item) => item.id), ["1"]);
});

test("existing category, metadata search, and sort still work without tag filters", () => {
  const newest = filterWardrobeItems(items, {
    category: "All",
    search: "everyday",
    tagIds: [],
    sortMode: "newest",
  });
  assert.deepEqual(newest.map((item) => item.id), ["3"]);

  const oldest = filterWardrobeItems(items, {
    category: "Tops",
    search: "",
    tagIds: [],
    sortMode: "oldest",
  });
  assert.deepEqual(oldest.map((item) => item.id), ["3", "1"]);
});
