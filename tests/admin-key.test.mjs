import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import {
  getAdminClientOptions,
  isSupabaseSecretKey,
} from "../src/lib/supabase/admin-key.mjs";

const fakeSecretKey = "sb_secret_fake_key_for_mock_requests";
const adminSource = await readFile(
  new URL("../src/lib/supabase/admin.ts", import.meta.url),
  "utf8",
);

test("validates the opaque secret-key prefix without decoding JWT claims", () => {
  assert.equal(isSupabaseSecretKey(fakeSecretKey), true);
  assert.equal(isSupabaseSecretKey("sb_secret_"), false);
  assert.equal(isSupabaseSecretKey("sb_secret_ bad"), false);
  assert.equal(isSupabaseSecretKey("sb_publishable_fake_key"), false);
  assert.equal(isSupabaseSecretKey("legacy.service.role.jwt"), false);
  assert.equal(isSupabaseSecretKey(""), false);
  assert.equal(isSupabaseSecretKey(undefined), false);
});

test("admin client sends its secret on SDK server requests", async () => {
  const observedHeaders = [];
  const client = createClient(
    "https://example.invalid",
    fakeSecretKey,
    {
      ...getAdminClientOptions(),
      global: {
        fetch: async (_input, init) => {
          observedHeaders.push(new Headers(init?.headers));
          return new Response("[]", {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        },
      },
    },
  );

  await client.from("account_storage_cleanup_jobs").select("user_id");
  await client.rpc("reserve_wardrobe_upload", {
    p_user_id: "test-user",
    p_reserved_bytes: 1,
    p_quota_bytes: 10,
  });
  await client.storage.from("wardrobe-images").list("test-user");
  await client.auth.admin.listUsers();

  assert.equal(observedHeaders.length, 4);
  for (const headers of observedHeaders) {
    assert.equal(headers.get("apikey"), fakeSecretKey);
    assert.equal(headers.get("authorization"), `Bearer ${fakeSecretKey}`);
  }
});

test("admin client disables session persistence, refresh, and URL detection", () => {
  const options = getAdminClientOptions();
  assert.deepEqual(options.auth, {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  });
});

test("the secret environment variable is confined to the server-only admin module", () => {
  assert.match(adminSource, /import "server-only";/);
  assert.match(adminSource, /process\.env\.SUPABASE_SECRET_KEY/);
  assert.doesNotMatch(adminSource, /NEXT_PUBLIC_SUPABASE_SECRET_KEY/);
  assert.doesNotMatch(adminSource, /SUPABASE_SERVICE_ROLE_KEY/);
});
