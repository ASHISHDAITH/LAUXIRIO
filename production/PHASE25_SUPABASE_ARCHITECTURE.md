# Phase 25 — Supabase architecture

## 1. Role of Supabase

The website uses a **client-owned Supabase project** as a **public, read-only
content backend**. It holds the salon's approved website content (settings,
services, lookbook, team, testimonials, editorial). It is **not** an
appointment/CRM store, and it holds no customer data.

- The site reads published content and **falls back to locally verified content**
  whenever Supabase is unconfigured, unreachable, empty or erroring.
- The owner edits content through the **Supabase Dashboard** (which uses the
  service role server-side). There is **no public admin portal** in this
  application.

## 2. Dependency

`@supabase/supabase-js@2.120.0` — pinned **exact** in `package.json`. No
`@supabase/ssr` is used: that helper exists for cookie-based auth sessions, and
this site has no user authentication, so there is no cookie/middleware wiring.

## 3. Client — `src/lib/supabase/server.ts`

- `getSupabaseEnv()` resolves `NEXT_PUBLIC_SUPABASE_URL` +
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (accepting the legacy
  `NEXT_PUBLIC_SUPABASE_ANON_KEY` name). A missing or non-HTTP(S)-URL value is
  treated as **"not configured"**, not as a fatal error.
- `getSupabaseClient()` creates one `@supabase/supabase-js` client with the
  **browser-safe publishable key only**, with
  `auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }`.
  It is used **only for public reads**; nothing here bypasses Row Level Security.
- A service-role key is never read, referenced or transmitted by any
  application code.

## 4. Schema — `supabase/migrations/0001_site_content.sql`

Six tables in the exposed `public` schema, all with Row Level Security enabled:

| Table | Purpose | Notable columns |
|---|---|---|
| `site_settings` | The verified public contact block | `business_name`, `whatsapp_number`, `contact_email`, `contact_phone`, `address_lines`, `opening_hours`, `instagram_url`, `maps_url`, `published` |
| `services` | Service menu | `slug` (unique), `name`, `category`, `description`, `image_path`, `image_alt`, `image_width/height`, `price_note`, `published`, `sort_order` |
| `gallery_items` | Lookbook | `title`, `media_path`, `alt_text`, `category`, `orientation` (check: portrait/landscape), `rights_state`, `published`, `sort_order` |
| `team_members` | Artist profiles | `name`, `role`, `profile`, `image_path`, `image_alt`, `specialties text[]`, `published`, `sort_order` |
| `testimonials` | Customer quotes | `quotation`, `attribution`, `publication_permission`, `published`, `sort_order` |
| `editorial_content` | Journal / editorial | `slug` (unique), `title`, `excerpt`, `body`, `seo_title`, `seo_description`, `published`, `sort_order` |

Publication defaults are conservative: `site_settings.published` defaults to
`true`, but `services`, `gallery_items`, `team_members`, `testimonials` and
`editorial_content` default to `false`, and `testimonials.publication_permission`
defaults to `'pending'`. Content is invisible to the public until the owner
deliberately publishes it.

Indexes back the public read paths: `services (published, sort_order)`,
`gallery_items (published, sort_order)`, `team_members (published, sort_order)`,
`editorial_content (published, slug)`.

An **optional** Supabase Storage bucket (`website-media`, public-read, no anon
write policy) is documented in comments for when the owner wants to manage
approved media in Supabase.

## 5. Content resolution — `src/lib/site-content.ts`

`getSiteContent()` returns services, gallery and artists with **per-section
fallback**:

- If the client is `null` (unconfigured) → local content.
- If any of the three reads errors → local content.
- An **empty** published table means *"not populated yet"*, not *"publish
  nothing"*, so each section independently falls back to the local content. A
  page therefore never renders an empty section because of a backend problem.
- Row mappers (`mapService`, `mapGalleryItem`, `mapArtist`) drop incomplete rows
  and normalise the media rights state.

`src/lib/site-settings.ts` resolves the settings block with precedence
**Supabase → server-only environment → verified local business config**, and
returns `whatsappNumber: null` when no verified number exists (the honest
unconfigured state).

## 6. Type safety — `src/lib/supabase/types.ts`

Hand-authored TypeScript types mirror the migration (`Database` → `public.Tables`
→ each row type). No codegen step is required, and the types are the single
source of truth shared by `site-content.ts` and `site-settings.ts`.

## 7. Media integration

`next.config.ts` allows `next/image` to load only the **configured** Supabase
project's public Storage path (`/storage/v1/object/public/**`), resolved from
`NEXT_PUBLIC_SUPABASE_URL` at build time. No third-party image host is permitted;
an unconfigured project simply yields no remote pattern.

## 8. Verification

The quality gate's live API check confirms the current honest state
(`content=local`, `whatsapp=unconfigured`) while no Supabase project is
configured. `tests/integration/site-content.test.ts` covers the fallback
behaviour. Security details are in
`PHASE25_SUPABASE_SECURITY_AND_RLS.md`.
