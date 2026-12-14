# Setup (Phase 25)

> **Booking has been retired.** The appointment API, booking form, PostgreSQL
> application schema, `/admin` console, Redis rate limiting and email
> notifications were removed in Phase 25. `/booking` now permanently redirects to
> `/contact`. This file previously documented the appointment system; it now
> documents the current premium-website setup. History:
> `production/PHASE25_BOOKING_COMPLEXITY_RETIREMENT.md`.

The site runs with **no** backend configured: it falls back to the verified local
content in `src/config/` and shows an honest "not configured" enquiry state.
Everything below is optional and enables the client-owned services. This document
contains **variable names and formats only — never secret values**.

## 1. Copy the environment template

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Never commit `.env` and never paste secret values into source files.

## 2. Public origin

- `NEXT_PUBLIC_SITE_URL` — the real canonical production origin, set **before
  building** so canonical/Open-Graph URLs, structured data and the sitemap are
  absolute. Without it, URL-dependent metadata is omitted rather than guessed.

## 3. Supabase (approved content backend, read-only)

Values are in the Supabase dashboard → Project Settings → API.

| Variable | Purpose | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL | example shape `https://<ref>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable (anon) key | browser-safe **only** because RLS is enabled |

- Apply [`supabase/migrations/0001_site_content.sql`](../supabase/migrations/0001_site_content.sql) to create the six tables (`site_settings`, `services`, `gallery_items`, `team_members`, `testimonials`, `editorial_content`).
- The migration enables **Row Level Security** on every table with select-only policies; `select` is granted to `anon`/`authenticated` and no writes are granted. Verify the policies and the granted privileges in the dashboard and run the Security Advisors before launch.
- Only the **publishable/anon** key belongs in a `NEXT_PUBLIC_*` variable. **Never** put a service-role/secret key in a `NEXT_PUBLIC_*` variable, and never commit a service-role key at all.
- With Supabase unconfigured, or a section empty, `src/lib/site-content.ts` falls back to `src/config/` per section, so no section renders empty. Content is edited in the Supabase dashboard/table editor — there is no admin portal.

## 4. WhatsApp (primary inquiry channel, server-only)

- `WHATSAPP_NUMBER` — the verified client number in international format, **digits only** (no `+`, spaces, brackets or dashes). Example shape `919876543210`.
- Preferred source of truth: the public `site_settings.whatsapp_number` row in Supabase. This variable is the fallback when Supabase is not used.
- Leave it unset until the client supplies a real verified number: the site then shows an honest "not configured" state and never emits a guessed or dummy link. The number is never invented.

## 5. Optional verified public contact details

Server-only; each is shown only when supplied, otherwise the honest "not published"
state is kept. Never invent these values.

| Variable | Example shape |
|---|---|
| `SALON_OPENING_HOURS` | `Mon–Sun, 10:00–20:00` |
| `SALON_CONTACT_EMAIL` | `hello@example.com` |
| `SALON_CONTACT_PHONE` | `+91 98765 43210` |
| `SALON_INSTAGRAM_URL` | `https://www.instagram.com/<handle>` |

## 6. Optional observability

- `NEXT_PUBLIC_WEB_VITALS_ENDPOINT` — opt-in real-user Core Web Vitals endpoint (off by default). Field metrics stay unmeasured until a real endpoint is provisioned.
- `ERROR_REPORTING_ENDPOINT`, `ERROR_REPORTING_TOKEN` — opt-in error-boundary reporting (off by default). No PII is ever sent.

## 7. Verification

```powershell
npm run quality      # 14 categories; writes production/MASTER_TEST_MANIFEST.json
npm run audit:media  # exits 0 (all placements are first-party)
```

`GET /api/health` reports `whatsapp=unconfigured` until a verified number is
supplied — that is the intended honest state, not an error.
