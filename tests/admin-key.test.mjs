import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import test from "node:test";
import { createClient } from "@supabase/supabase-js";
import { getJwtRoleClaim } from "../src/lib/supabase/admin-key.mjs";

function fakeJwt(role) {
  const payload = Buffer.from(JSON.stringify({ role })).toString("base64url");
  return `header.${payload}.signature`;
}

test("identifies only the legacy JWT service_role claim without exposing the token", () => {
  assert.equal(getJwtRoleClaim(fakeJwt("service_role")), "service_role");
  assert.equal(getJwtRoleClaim(fakeJwt("authenticated")), "authenticated");
  assert.equal(getJwtRoleClaim("sb_secret_fake_test_key"), null);
  assert.equal(getJwtRoleClaim("not-a-jwt"), null);
  assert.equal(getJwtRoleClaim(""), null);
});

test("the installed SDK sends an opaque sb_secret key as a PostgREST bearer token", async () => {
  const dummyKey = "sb_secret_fake_key_for_mock_fetch";
  let observedHeaders;
  const client = createClient("https://example.invalid", dummyKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      fetch: async (_input, init) => {
        observedHeaders = new Headers(init?.headers);
        return new Response("[]", {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      },
    },
  });

  await client.from("account_storage_cleanup_jobs").select("user_id");

  assert.equal(
    observedHeaders.get("authorization"),
    `Bearer ${dummyKey}`,
  );
  assert.equal(observedHeaders.get("apikey"), dummyKey);
});
