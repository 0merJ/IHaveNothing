import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const migration = await readFile(
  new URL(
    "../supabase/migrations/20261128220000_account_cleanup_job_permissions.sql",
    import.meta.url,
  ),
  "utf8",
);
const referencePermissionMigration = await readFile(
  new URL(
    "../supabase/migrations/20261128224000_clothing_image_reference_read_permission.sql",
    import.meta.url,
  ),
  "utf8",
);
const server = await readFile(
  new URL("../src/lib/wardrobe/server.ts", import.meta.url),
  "utf8",
);
const adminClient = await readFile(
  new URL("../src/lib/supabase/admin.ts", import.meta.url),
  "utf8",
);

test("account cleanup queue grants only worker-required access to service_role", () => {
  assert.match(
    migration,
    /revoke all on table public\.account_storage_cleanup_jobs\s+from public, anon, authenticated, service_role;/i,
  );
  assert.match(
    migration,
    /grant select, delete on table public\.account_storage_cleanup_jobs\s+to service_role;/i,
  );
  assert.doesNotMatch(
    migration,
    /grant[^;]*\bto\s+(?:public|anon|authenticated)\b/i,
  );
});

test("account cleanup reads the queue through the server-only admin client", () => {
  const cleanupWorker = server.match(
    /export async function processPendingAccountStorageCleanup\(\): Promise<void> \{[\s\S]*?(?=\n\}\n\nasync function getAuthenticatedWardrobeClient)/,
  )?.[0];

  assert.ok(cleanupWorker);
  assert.match(cleanupWorker, /const admin = createAdminClient\(\)/);
  assert.match(cleanupWorker, /\.from\("account_storage_cleanup_jobs"\)/);
  assert.match(adminClient, /import "server-only"/);
  assert.match(adminClient, /process\.env\.SUPABASE_SECRET_KEY/);
});

test("reference-count reads are granted only to the server service role", () => {
  assert.match(
    referencePermissionMigration,
    /grant select on table public\.clothing_items to service_role;/i,
  );
  assert.doesNotMatch(
    referencePermissionMigration,
    /grant[^;]*\bto\s+(?:public|anon|authenticated)\b/i,
  );
});
