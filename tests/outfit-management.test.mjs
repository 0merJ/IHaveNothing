import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  isValidOutfitId,
  validateOutfitListFilters,
  validateOutfitPayload,
} from "../src/lib/outfits/validation.mjs";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const [
  schema,
  migration,
  outfitApi,
  outfitRoutes,
  clothingRoute,
  outfitTagRoutes,
  outfitServer,
  outfitBuilder,
  detailRoute,
  deleteRoute,
] = await Promise.all([
  read("supabase/migrations/20261128210000_wardrobe_schema.sql"),
  read("supabase/migrations/20261128231100_outfit_management.sql"),
  read("src/lib/outfits/api.ts"),
  Promise.all([
    read("src/app/api/outfits/route.ts"),
    read("src/app/api/outfits/[id]/route.ts"),
  ]).then((routes) => routes.join("\n")),
  read("src/app/api/outfits/clothing/route.ts"),
  Promise.all([
    read("src/app/api/outfits/tags/route.ts"),
    read("src/app/api/outfits/tags/[id]/route.ts"),
  ]).then((routes) => routes.join("\n")),
  read("src/lib/outfits/server.ts"),
  read("src/features/outfits/outfit-builder.tsx"),
  read("src/app/app/outfits/[id]/page.tsx"),
  read("src/app/api/outfits/[id]/route.ts"),
]);

const firstId = "00000000-0000-4000-8000-000000000001";
const secondId = "00000000-0000-4000-8000-000000000002";

test("outfit payload trims names and descriptions and accepts empty associations", () => {
  assert.deepEqual(
    validateOutfitPayload({
      name: "  Office layers  ",
      description: "  A light jacket over a shirt. ",
      clothingItemIds: [],
      tagIds: [],
    }),
    {
      payload: {
        name: "Office layers",
        description: "A light jacket over a shirt.",
        clothingItemIds: [],
        tagIds: [],
      },
      error: null,
    },
  );
  assert.equal(
    validateOutfitPayload({
      name: "   ",
      description: "",
      clothingItemIds: [],
      tagIds: [],
    }).payload,
    null,
  );
});

test("outfit payload rejects oversized fields, malformed IDs, and duplicate associations", () => {
  assert.equal(
    validateOutfitPayload({
      name: "x".repeat(101),
      clothingItemIds: [],
      tagIds: [],
    }).payload,
    null,
  );
  assert.equal(
    validateOutfitPayload({
      name: "Valid",
      description: "x".repeat(2001),
      clothingItemIds: [],
      tagIds: [],
    }).payload,
    null,
  );
  assert.equal(
    validateOutfitPayload({
      name: "Valid",
      clothingItemIds: [firstId, firstId],
      tagIds: [],
    }).payload,
    null,
  );
  assert.equal(
    validateOutfitPayload({
      name: "Valid",
      clothingItemIds: ["not-a-uuid"],
      tagIds: [],
    }).payload,
    null,
  );
  assert.equal(isValidOutfitId(firstId), true);
  assert.equal(isValidOutfitId("not-a-uuid"), false);
});

test("outfit list filters accept multiple tags and reject invalid offsets or duplicate tags", () => {
  const filters = new URLSearchParams();
  filters.set("q", "  work ");
  filters.append("tag", firstId);
  filters.append("tag", secondId);
  filters.set("sort", "name");
  assert.deepEqual(validateOutfitListFilters(filters), {
    filters: {
      query: "work",
      sort: "name",
      offset: 0,
      tagIds: [firstId, secondId],
    },
    error: null,
  });

  filters.append("tag", firstId);
  assert.equal(validateOutfitListFilters(filters).filters, null);
  assert.equal(
    validateOutfitListFilters(new URLSearchParams("offset=-1")).filters,
    null,
  );
});

test("existing outfit schema enforces ownership, scoped tags, and intentional cascades", () => {
  assert.match(schema, /create table public\.outfits/i);
  assert.match(
    schema,
    /create table public\.outfit_items[\s\S]*?foreign key \(user_id, outfit_id\)[\s\S]*?references public\.outfits \(user_id, id\)[\s\S]*?on delete cascade/i,
  );
  assert.match(
    schema,
    /foreign key \(user_id, clothing_item_id\)[\s\S]*?references public\.clothing_items \(user_id, id\)[\s\S]*?on delete cascade/i,
  );
  assert.match(
    schema,
    /create table public\.outfit_tags[\s\S]*?check \(scope = 'outfit'\)[\s\S]*?foreign key \(user_id, tag_id, scope\)[\s\S]*?references public\.tags \(user_id, id, scope\)[\s\S]*?on delete cascade/i,
  );
  assert.match(
    schema,
    /create policy "Users manage their outfits"[\s\S]*?auth\.uid\(\).*?user_id/i,
  );
  assert.match(
    schema,
    /create policy "Users manage their outfit items"[\s\S]*?auth\.uid\(\).*?user_id/i,
  );
  assert.match(
    schema,
    /create policy "Users manage their outfit tags"[\s\S]*?auth\.uid\(\).*?user_id/i,
  );
});

test("outfit migration uses invoker functions, authenticated grants, and owner checks", () => {
  assert.equal((migration.match(/security invoker/gi) ?? []).length, 5);
  assert.doesNotMatch(migration, /security definer/i);
  assert.match(migration, /set search_path = ''/i);
  assert.match(migration, /auth\.uid\(\)/i);
  assert.match(migration, /clothing_item\.user_id = v_user_id/i);
  assert.match(migration, /tag\.user_id = v_user_id[\s\S]*?tag\.scope = 'outfit'/i);
  assert.match(migration, /outfit_tag\.tag_id = any \(p_tag_ids\)/i);
  assert.match(migration, /revoke all on function[\s\S]*?from public, anon/i);
  assert.match(migration, /grant execute on function[\s\S]*?to authenticated/i);
  assert.match(migration, /p_limit is null[\s\S]*?p_offset is null/i);
  assert.match(migration, /cardinality\(p_clothing_item_ids\) > 500/i);
  assert.match(migration, /cardinality\(p_tag_ids\) > 100/i);
});

test("outfit API uses authenticated scoped RPCs and never uses an admin client", () => {
  assert.match(outfitApi, /request\.headers\.get\("origin"\)/);
  assert.match(outfitApi, /supabase\.auth\.getUser\(\)/);
  assert.match(outfitApi, /maximumPayloadBytes/);
  assert.match(outfitRoutes, /create_outfit_with_associations/);
  assert.match(outfitRoutes, /update_outfit_with_associations/);
  assert.match(outfitRoutes, /\.eq\("user_id", authenticated\.userId\)/);
  assert.match(outfitRoutes, /\.from\("outfits"\)[\s\S]*?\.delete\(\)/);
  assert.doesNotMatch(`${outfitApi}\n${outfitRoutes}`, /createAdminClient|SUPABASE_SECRET_KEY/);
});

test("outfit CRUD and details stay owner-scoped and preserve clothing records", () => {
  assert.match(outfitRoutes, /"create_outfit_with_associations"/);
  assert.match(outfitRoutes, /"update_outfit_with_associations"/);
  assert.match(deleteRoute, /\.from\("outfits"\)[\s\S]*?\.delete\(\)[\s\S]*?\.eq\("user_id", authenticated\.userId\)/);
  assert.match(outfitServer, /getOutfitDetailData[\s\S]*?\.from\("outfits"\)[\s\S]*?\.eq\("user_id", userId\)[\s\S]*?\.eq\("id", outfitId\)/);
  assert.match(outfitServer, /\.from\("outfit_items"\)[\s\S]*?\.eq\("user_id", userId\)[\s\S]*?\.in\("outfit_id", outfitIds\)/);
  assert.match(outfitServer, /\.from\("outfit_tags"\)[\s\S]*?\.eq\("scope", "outfit"\)/);
  assert.match(detailRoute, /isValidOutfitId\(id\)/);
  assert.match(
    schema,
    /foreign key \(user_id, clothing_item_id\)[\s\S]*?references public\.clothing_items \(user_id, id\)[\s\S]*?on delete cascade/i,
  );
  assert.doesNotMatch(migration, /delete from public\.clothing_items/i);
});

test("outfit tags remain isolated from clothing tags and mutations are owner-scoped", () => {
  assert.match(outfitTagRoutes, /scope: "outfit"/);
  assert.match(outfitTagRoutes, /\.eq\("scope", "outfit"\)/);
  assert.match(outfitTagRoutes, /\.eq\("user_id", authenticated\.userId\)/);
  assert.match(outfitTagRoutes, /export async function POST/);
  assert.match(outfitTagRoutes, /export async function PATCH/);
  assert.match(outfitTagRoutes, /export async function DELETE/);
  assert.doesNotMatch(outfitTagRoutes, /scope: "clothing"/);
});

test("clothing search is paginated, authenticated, and the builder keeps selected items across searches", () => {
  assert.match(clothingRoute, /getAuthenticatedOutfitReadRequest/);
  assert.match(clothingRoute, /offset > 100000/);
  assert.match(clothingRoute, /searchOutfitClothingOptions/);
  assert.match(outfitServer, /p_limit: outfitClothingPageSize \+ 1/);
  assert.match(outfitServer, /p_offset: offset/);
  assert.match(outfitBuilder, /setSelectedItems\(\(current\)/);
  assert.match(outfitBuilder, /selectedItems\.map\(\(item\) => item\.id\)/);
  assert.match(outfitBuilder, /method: mode === "edit" \? "PATCH" : "POST"/);
});

test("outfit association writes validate ownership and replace links without deleting outfits or clothing", () => {
  assert.match(migration, /delete from public\.outfit_items[\s\S]*?insert into public\.outfit_items/i);
  assert.match(migration, /delete from public\.outfit_tags[\s\S]*?insert into public\.outfit_tags/i);
  assert.match(migration, /clothing_item\.id = selected\.item_id[\s\S]*?clothing_item\.user_id = v_user_id/i);
  assert.match(migration, /tag\.id = selected\.tag_id[\s\S]*?tag\.user_id = v_user_id[\s\S]*?tag\.scope = 'outfit'/i);
  assert.match(migration, /raise exception[\s\S]*?Invalid clothing item selection/i);
  assert.match(migration, /raise exception[\s\S]*?Invalid outfit tag selection/i);
  assert.match(schema, /primary key \(user_id, outfit_id, clothing_item_id\)/i);
  assert.match(schema, /primary key \(user_id, outfit_id, tag_id\)/i);
});
