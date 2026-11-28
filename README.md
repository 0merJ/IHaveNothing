# I Have Nothing

A personal digital wardrobe built with Next.js, TypeScript, Tailwind CSS, and
Supabase. The project includes the public entry page, Supabase authentication,
a protected workspace, private image storage policies, and a responsive
frontend preview of the wardrobe and outfit experience.

## Requirements

- Node.js 20.9 or newer (Node 24 LTS recommended)
- npm
- A Supabase project for authentication and hosted storage

## Local setup

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create local environment settings:

   ```bash
   cp .env.example .env.local
   ```

3. In the Supabase dashboard, copy the project URL and publishable key into
   `.env.local`. Set `NEXT_PUBLIC_SITE_URL` to `http://localhost:3000`. To
   enable account deletion, also set `SUPABASE_SERVICE_ROLE_KEY` from the
   project API settings; keep this key server-only.

4. Apply the storage migration. Install the Supabase CLI, then link this folder
   to your project and push the migration:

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
shows a mock-data preview when Supabase environment variables are absent. Its
search, filters, outfit builder, favourites, and discovery interactions are
frontend-only and are not saved. With Supabase configured, `/app` uses the real
authentication guard; the wardrobe and outfit data workflows remain unconnected
until a later phase.

The preview loads fashion images from Unsplash and therefore needs an internet
connection for those images.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Client-safe Supabase publishable key |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical app URL used for email confirmation callbacks |
| `SUPABASE_SERVICE_ROLE_KEY` | Account deletion only | Server-only Supabase admin key; never expose with a `NEXT_PUBLIC_*` name |

Only the publishable key belongs in frontend environment variables. Do not add a
Supabase service-role key to `NEXT_PUBLIC_*` variables. The service-role key is
used only by the account-deletion endpoint.

## Project structure

```text
src/
  app/
    (auth)/             Sign-in and sign-up routes
    actions/            Server-side authentication actions
    app/                Protected workspace and wardrobe/outfit preview routes
    api/account/        Account deletion endpoint
    auth/callback/      Email confirmation callback
  components/           Shared navigation, wardrobe UI, and authentication form
  features/             Preview state and page-specific wardrobe/outfit UI
  lib/mock-wardrobe.ts   Shared, replaceable preview dataset
  lib/supabase/         Browser/server clients and environment validation
  proxy.ts              Refreshes Supabase sessions and guards /app routes
supabase/
  config.toml
  migrations/           Versioned database and storage changes
```

The `wardrobe-images` bucket is private. Its migration restricts uploads to
JPEG, PNG, and WebP, limits each object to 10 MiB, and scopes read/write access
to the authenticated user's first storage-path segment. Store object paths in
future database records and use signed URLs when rendering private images.
Per-user aggregate storage quotas will be enforced alongside the upload flow;
this phase only establishes the bucket's 10 MiB per-image limit.

Account deletion first removes the user's bucket objects and only then deletes
the Supabase Auth account. The wardrobe schema cascades Auth deletion through
all user-owned database records. Cleanup is retryable: if storage cleanup fails,
the account is retained; if Auth deletion fails after image cleanup, retrying
completes the operation. The endpoint requires an authenticated same-origin
request and a server-only service-role key. A temporary service-role-only
deletion lock blocks that user's storage access during cleanup; failed attempts
release the lock where possible, and retrying deletion can resume if cleanup
or lock release fails.

## Database schema

The versioned migrations in `supabase/migrations/` define the backend schema.
`20261128210000_wardrobe_schema.sql` adds:

- `clothing_items` and `outfits`, owned by Supabase Auth users.
- `tags`, scoped independently to clothing or outfits, with reusable,
  case-insensitive names per user and scope.
- `outfit_items`, `clothing_item_tags`, and `outfit_tags` relationship tables.
- `outfit_favourites`, with one row per user and outfit.
- `wear_events`, one row per wear, so counts and last-worn dates are derived.
- `outfit_summaries`, a security-invoker view exposing item/wear counts,
  last-worn time, and whether an outfit has no remaining clothing items.

Composite foreign keys include `user_id` on relationships, preventing users
from connecting their records to another user's outfits, clothing, or tags.
Deleting a clothing item cascades only its item/tag relationships; outfits
remain. Deleting an outfit cascades its item/tag relationships, favourite, and
wear events. Deleting the Auth user cascades all of their database records. The
clothing `image_path` is a private bucket-relative path whose first segment
must be the owning user's ID; it is not a public URL.

Apply migrations to a local Supabase stack with:

```bash
supabase start
supabase db reset
```

This applies the wardrobe schema and account-deletion lock migrations after the
private storage migration.

Apply migrations to a linked project with:

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

Before deploying, create two test accounts and use each account's authenticated
session through the app or Supabase Data API. Confirm each account can read and
write its own rows but cannot read the other's clothing, outfits, or tags.
Attempt cross-user outfit-item, tag, favourite, and wear-event inserts; the
database should reject the mismatched owner IDs. Also delete a clothing item
and confirm its outfit remains (with `is_incomplete = true` if no items remain),
then delete an outfit and confirm its relationships, favourite, and wear events
are removed. Do not use the SQL editor as the only RLS check; it normally runs
with elevated database privileges rather than a user's authenticated role.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```

Database migrations require the Supabase CLI and either a linked Supabase
project or a local Supabase stack. Local Supabase development additionally
requires Docker.
