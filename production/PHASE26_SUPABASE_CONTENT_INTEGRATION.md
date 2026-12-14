# Phase 26 — Supabase content integration (26C)

The site already integrates the **client-owned** Supabase project (Phase 25).
Phase 26 inspected that integration against the current brief, confirmed it
matches the required model, and made **no schema or client change** — because
none was needed and the brief forbids adding `@supabase/ssr`, new projects or
unapproved production database changes.

## 1. Client and configuration

`src/lib/supabase/server.ts`:

- Reads only `NEXT_PUBLIC_SUPABASE_URL` and
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or the legacy
  `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
- `getSupabaseEnv()` returns `null` when either is missing or the URL is not a
  valid `http(s)` URL, so a misconfiguration degrades to local content instead
  of throwing.
- `isSupabaseConfigured()` and `getSupabaseHostname()` expose coarse state only
  (the hostname is used to allow the project's Storage CDN in `next/image`).
- A single cached `SupabaseClient<Database>` is created with
  `auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }`
  and a diagnostic header `x-application-name: velvet-salon-website`.
- **No `@supabase/ssr` dependency.** There is no customer authentication, so the
  cookie-based SSR helper is deliberately absent.
- **No secret key is referenced anywhere.** Only the browser-safe publishable
  key is read; no `NEXT_PUBLIC_` variable holds a secret.

## 2. Environment names

Documented in `.env.example` (no values committed):

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | public (build) | absolute canonical/OG/sitemap URLs |
| `NEXT_PUBLIC_SUPABASE_URL` | public | client-owned project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | public | publishable/anon key (RLS-protected) |
| `WHATSAPP_NUMBER` | server-only | fallback verified number |
| `SALON_OPENING_HOURS`, `SALON_CONTACT_EMAIL`, `SALON_CONTACT_PHONE`, `SALON_INSTAGRAM_URL` | server-only | optional verified contact facts |

No credentials were requested in chat and none were invented.

## 3. Typed data model

`src/lib/supabase/types.ts` mirrors the migration and exposes one `Database`
type with six tables: `site_settings`, `services`, `gallery_items`,
`team_members`, `testimonials`, `editorial_content`. `Views`, `Functions`,
`Enums` and `CompositeTypes` are typed empty. The website's read surface is
`services`, `gallery_items`, `team_members` (content) and `site_settings`
(settings).

## 4. Isolation of access from presentation

Data access is confined to dedicated modules; no component talks to Supabase:

- `src/lib/site-content.ts` — `getSiteContent()` reads
  `services` / `gallery_items` / `team_members` filtered `published = true`,
  ordered by `sort_order`, maps rows to the presentation `SiteService` /
  `SiteGalleryItem` / `SiteArtist` shapes, and **falls back per section** to
  `src/config/content.ts` when a table is empty/errors/unconfigured.
- `src/lib/site-settings.ts` — `getSiteSettings()` resolves with precedence
  Supabase `site_settings` → server-only env → premises defaults, reporting
  `source: "supabase" | "environment" | "premises"`.
- `src/app/api/health/route.ts` — reports only coarse states
  (`content: "supabase" | "local"`, `whatsapp: "configured" | "unconfigured"`)
  and never leaks URL, host or credential.

## 5. Graceful degradation

- Missing config → `getSupabaseClient()` returns `null` → local verified content.
- Query error or empty result → per-section local fallback.
- The site is fully usable with Supabase offline; the build does not depend on
  it (production build passes with no credentials configured).
- **No fake content is ever substituted**: when a row is absent the site shows
  the verified local fallback or an honest "profile/details pending" state —
  never invented data.

## 6. Migration safety

- `supabase/migrations/0001_site_content.sql` is a **versioned** migration;
  the schema is idempotent (`create table if not exists`, `drop policy if
  exists`, `create index if not exists`).
- The migration is **not applied from this repository** and **no production
  database was changed** during Phase 26. The owner applies it in the Supabase
  Dashboard (SQL Editor) or via `supabase db push` after review.
- No migration file and no data were overwritten.

## 7. Status

**Supabase project: OWNER REQUIRED.** The project URL and publishable key are not
configured in this repository, so content resolves from the verified local
fallback and `/api/health` reports `content=local`. This is recorded as a
specific owner blocker (see `PHASE26_TEST_MANIFEST.json`), not concealed with
fabricated content.
