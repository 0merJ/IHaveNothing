# I Have Nothing

A personal digital wardrobe built with Next.js, TypeScript, Tailwind CSS, and
Supabase. Clothing items, private image storage, and account authentication use
Supabase. Saved outfit creation, browsing, editing, and organisation also use
authenticated Supabase data.

## Requirements

- Node.js 20.9 or newer (Node 24 LTS recommended)
- npm
- A Supabase project for authentication, database, and private storage
- Supabase CLI and Docker for local database testing

## Local setup

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create local environment settings:

   ```bash
   cp .env.example .env.local
   ```

3. In the Supabase dashboard, copy the project URL, publishable key, and
   server-only secret API key into `.env.local`. Set
   `NEXT_PUBLIC_SITE_URL` to `http://localhost:3000`. `SUPABASE_SECRET_KEY`
   is required for server-side image management and account deletion; never
   expose it to the browser. The server admin client accepts only the new
   `sb_secret_...` format and does not fall back to a legacy JWT key.
   `WARDROBE_STORAGE_QUOTA_MB` is optional and defaults to `250` MiB.

4. Apply all versioned migrations. Install the Supabase CLI, then link this
   folder to your project and push the migrations:

   ```bash
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   supabase db push
   ```

5. In Supabase Authentication settings, allow `http://localhost:3000` as the
   site URL and `http://localhost:3000/auth/callback` as a redirect URL. Enable
   email/password sign-up and configure email confirmation to match your needs.

6. Start the development server:

   ```bash
   npm run dev
   ```

   Open <http://localhost:3000>.

The public landing page can be viewed before configuring Supabase. Sign-up and
sign-in require a configured Supabase project. In development only, `/app`
shows a preview when Supabase is absent. Wardrobe routes display setup guidance
instead of pretending preview clothing is saved. With Supabase configured,
users can create, browse, edit, and delete their own clothing items, manage
reusable clothing tags, and filter their wardrobe by tags. Users can also
create, browse, edit, and delete outfits, compose them from existing clothing,
and manage outfit-specific tags. Favourites, wear tracking, and discovery
remain preview-only.

The preview loads fashion images from Unsplash and therefore needs an internet
connection for those images.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL; also used to allow signed wardrobe image URLs in Next.js |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Client-safe Supabase publishable key |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical app URL used for email callbacks and same-origin mutation checks |
| `SUPABASE_SECRET_KEY` | Wardrobe images and account deletion | Server-only Supabase secret API key (`sb_secret_...`); never expose with a `NEXT_PUBLIC_*` name |
| `WARDROBE_STORAGE_QUOTA_MB` | No | Positive whole-number per-user quota in MiB; defaults to `250` |

Set public Supabase environment variables in the build environment as well as
the runtime environment so Next.js can allow the project's private signed-image
URLs. Only the publishable key belongs in frontend environment variables. Do
not add `SUPABASE_SECRET_KEY` to a `NEXT_PUBLIC_*` variable.

## Project structure

```text
src/
  app/
    (auth)/                  Sign-in and sign-up routes
    actions/                 Server-side authentication actions
    app/                     Protected dashboard and wardrobe routes
    api/account/             Account deletion endpoint
    api/wardrobe/            Authenticated clothing mutations
    auth/callback/           Email confirmation callback
  components/                Shared navigation and wardrobe UI
  features/                  Wardrobe forms/pages and outfit preview UI
  lib/wardrobe/              Wardrobe types, authenticated queries, mutations
  lib/supabase/              Browser/server clients and environment validation
  proxy.ts                   Refreshes Supabase sessions and guards /app routes
supabase/
  config.toml
  migrations/                 Versioned database and storage changes
```

## Wardrobe images and quota

The `wardrobe-images` bucket is private. The bucket restricts objects to JPEG,
PNG, and WebP and limits each image to 10 MiB. The server verifies the
authenticated user, file size, declared MIME type, and image file signature
before upload. Object paths are generated server-side under the owning user's
UUID folder, and only the path is stored in `clothing_items.image_path`.
Authenticated reads use expiring signed URLs. Direct client uploads, updates,
and deletes are denied; server-side storage operations use the service-role
key after ownership validation.

Each user has an initial quota of 250 MiB. Set `WARDROBE_STORAGE_QUOTA_MB` to a
positive whole number to change it. A database reservation function serializes
concurrent upload reservations and measures existing object sizes from
Supabase Storage metadata; it does not trust browser-reported usage. Image
replacement temporarily requires enough free quota for the new image while the
old image remains available. A quota error is shown before the upload is
accepted.

If a database insert fails after upload, the server attempts to remove the
unreferenced object and records a durable cleanup job if storage removal fails.
Image replacement and item deletion enqueue cleanup in the same database
transaction as their database change. Pending jobs are retried during wardrobe
reads and mutations. Failed cleanup is surfaced to the user and logged; account
deletion also removes every object under the user's storage folder.

Account deletion obtains a database lock coordinated with in-flight image
reservations before cleaning storage. If an upload is still finishing, deletion
asks the user to retry after it completes. Database foreign keys cascade Auth
deletion through all user-owned records.

## Database schema and migrations

Use Supabase migrations for all schema changes. Never manually alter the
production database. For a local Supabase stack:

```bash
supabase start
supabase db reset
```

For a linked project:

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

The migrations define:

- `clothing_items` and `outfits`, owned by Supabase Auth users.
- `tags`, scoped independently to clothing or outfits.
- `outfit_items`, `clothing_item_tags`, and `outfit_tags` relationship tables.
- `outfit_favourites` and individual `wear_events`.
- `outfit_summaries`, a security-invoker view with item/wear counts and
  incomplete-outfit status.
- `account_deletion_locks`, preventing storage access while account cleanup is
  active.
- `account_storage_cleanup_jobs`, which survive Auth-user deletion so storage
  cleanup can be retried if the Storage API is unavailable.
- `wardrobe_upload_reservations` and server-only quota functions for atomic
  upload reservations.
- `wardrobe_storage_cleanup_jobs` for retryable file cleanup after database
  changes. Cleanup checks for remaining clothing-item references and blocks
  new references to queued paths until removal finishes.

The Phase 4 migration, `20261128212000_wardrobe_storage_management.sql`, makes
the clothing name optional, denies direct authenticated storage writes, and
adds upload quota reservations, durable storage cleanup queues, and
ownership-checked clothing mutation functions. The image-path index is
non-unique to remain compatible with existing duplicate paths; new mutations
prevent creating additional shared references.

The Phase 5 migration,
`20261128225500_clothing_tag_mutations.sql`, adds authenticated,
security-invoker functions that replace an item's clothing tags and wrap the
existing image-aware create/update functions in the same database transaction.
The `tags` and `clothing_item_tags` tables, case-insensitive per-user tag
uniqueness, owner-safe foreign keys, indexes, and RLS policies are defined by
the earlier wardrobe schema migration; the Phase 5 migration does not weaken
those protections.

The Phase 6 migration, `20261128231100_outfit_management.sql`, adds indexes for
outfit browsing and authenticated security-invoker functions for atomic outfit
create/update, association replacement, filtered/paginated outfit lists, and
paginated wardrobe searches used by the outfit builder. It relies on the
existing owner-composite foreign keys, grants, and RLS policies; it does not
add privileged access or modify the existing table policies.

Composite foreign keys include `user_id` on relationships, preventing users
from connecting their records to another user's outfits, clothing, or tags.
Deleting a clothing item cascades only its item/tag relationships; outfits
remain. Deleting an outfit cascades its item/tag relationships, favourite, and
wear events. The clothing `image_path` and cleanup-job object paths must begin
with the owning user's ID.

The wardrobe migration enables RLS on every user-owned table. Upload quota and
cleanup tables have no authenticated policies and are available only to the
service role. The follow-up
`20261128220000_account_cleanup_job_permissions.sql` migration limits direct
account-cleanup queue access to service-role SELECT/DELETE; inserts are handled
by restricted database functions. The two clothing image create/update/delete database functions are security-definer functions
that explicitly check `auth.uid()` ownership. The create function checks that
the user's uploaded object exists; update and delete atomically enqueue image
paths before changing or deleting a clothing row.

## Manual backend and security testing

With local Supabase or a configured test project:

1. Create two authenticated test users. Verify each user can list and manage
   their own clothing but cannot read or modify the other's clothing.
2. Submit valid JPEG, PNG, and WebP files; verify malformed signatures, other
   MIME types, zero-byte files, and files over 10 MiB are rejected server-side.
3. Attempt Storage REST uploads, updates, and deletes with a user's publishable
   key. Those direct mutations should be denied; the application API should
   accept only authenticated same-origin requests.
4. Fill a user's configured storage quota and issue concurrent upload
   requests. Verify the reservations prevent over-allocation and the UI shows
   the quota message.
5. Edit an item with and without a replacement image. Verify failed database
   updates preserve the existing image and queued cleanup retries remove
   replaced files.
6. Delete an item linked to outfits. Verify the outfits remain, an empty outfit
   is marked incomplete, and storage cleanup is either complete or queued.
7. Attempt cross-user outfit-item, tag, favourite, and wear-event inserts; the
   database should reject mismatched owner IDs.
8. Begin account deletion during an upload. Verify deletion waits for active
   upload reservations and then removes the user's files and database rows.
   Simulate an Auth deletion failure and verify images remain intact. Simulate
   a Storage cleanup failure after Auth deletion and verify the durable cleanup
   job is retried on a later authenticated wardrobe request.
9. Create a clothing tag, then try creating the same name with different
   casing. Verify it is rejected as a duplicate. Assign multiple tags to an
   item, reuse one on another item, then rename and delete a tag. Verify
   deletion removes only that tag's item links and leaves the clothing intact.
10. Select multiple tags on My Wardrobe and verify an item matching any
    selected tag is shown. Combine tag selection with category and search,
    then clear the filters.
11. Apply `20261128231100_outfit_management.sql` locally, then create an outfit
   with no clothing, add and remove clothing, edit its name/description, and
   delete it. Verify the clothing records and outfit tags remain after outfit
   deletion.
12. Create outfit tags with names that differ only by case, assign reusable tags
   to several outfits, and verify outfit tag filters use OR matching while
   combining with name search and sorting.
13. In two authenticated accounts, verify outfit lists, outfit tags, clothing
   choices, and all mutations remain isolated. Delete a clothing item linked
   to an outfit and confirm only its association is removed.

Do not use the SQL editor as the only RLS check; it normally runs with elevated
database privileges rather than a user's authenticated role. Static checks and
the application build do not verify live PostgreSQL RLS behavior.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
git diff --check
```

Database migrations require the Supabase CLI and either a linked Supabase
project or a local Supabase stack. Local Supabase development additionally
requires Docker.
