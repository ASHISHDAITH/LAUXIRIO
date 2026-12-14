# Phase 25 — Booking complexity retirement

## 1. Purpose

Remove the appointment/booking platform so the website is a **premium marketing
site** whose only conversion path is a customer-initiated WhatsApp enquiry. This
report records exactly what was removed, what was deliberately kept, and the
current route/API behaviour.

## 2. Files removed from the working tree

The following tracked files were deleted (`git status` shows them as ` D` — the
deletions were **not** staged, committed or pushed):

| Path | What it was |
|---|---|
| `src/app/api/appointments/route.ts` | Appointment options / availability / submission API |
| `src/app/api/admin/appointments/route.ts` | Bearer-token-protected admin booking API |
| `src/app/admin/page.tsx` | Internal booking-request console |
| `src/app/admin/layout.tsx` | Admin console layout |
| `src/components/BookingForm.tsx` | Public booking form |
| `src/lib/booking-config.ts` | Location/stylist/service/slot configuration loader |
| `src/lib/database.ts` | PostgreSQL connection + appointment queries |
| `scripts/migrate.mjs` | PostgreSQL schema migration runner |

The booking-era helper modules (`src/lib/rate-limit.ts`, the shared-Redis
adapter, `src/lib/redis-client.ts`), the `/api/vitals` ingestion route, the
`scripts/verify-booking-config.mjs` checker and the booking integration tests were
never tracked in the index and were removed from the working tree as well.

## 3. Dependencies removed

From `package.json`:

- `react-hook-form`, `@hookform/resolvers` — the booking form's field library.
- `pg`, `@types/pg` — the PostgreSQL driver.
- `zod` — request validation for the appointment API.

`npm audit` reports **0 vulnerabilities** after the removal (quality-gate
category 7, PASS).

## 4. Scripts removed

`db:migrate`, `verify:booking` and the booking/rate-limit test scripts are gone.
The remaining npm scripts are `dev`, `build`, `start`, `lint`, `typecheck`,
`test`, `test:coverage`, `test:e2e`, `quality`, `verify:headers`, `seo:audit`,
`seo:check`, `audit:media`, `search:cluster`, `search:cluster:strict`.

## 5. Deliberately retained

- **`docs/database.sql`** — kept as history. It documents the former schema; it is
  no longer applied by any script. (Nothing was deleted.)
- **`supabase/migrations/0001_site_content.sql`** — the *new* Phase 25 schema, a
  different, public-read-only content schema. See
  `PHASE25_SUPABASE_ARCHITECTURE.md`.
- **`src/app/api/health/route.ts`** — the only remaining route handler. It is a
  coarse probe that reports `whatsapp=unconfigured` and never leaks configuration
  details.
- **Historical reports** in `production/` (PHASE16–PHASE24) — kept unchanged as the
  audit trail of the booking-era work.

## 6. Verified current behaviour (quality gate, 2026-12-13)

Live HTTP contract checks against the production server
(`production/MASTER_TEST_MANIFEST.json`, category 5, PASS):

- `GET /api/health` → **200**, body reports `status=ok`, `content=local`,
  `whatsapp=unconfigured`, and contains no URL/host/credential tokens.
- `GET /api/appointments` → **404** (retired).
- `GET /api/admin/appointments` → **404** (retired).
- `GET /api/<unknown>` → **404**.

The production build (gate category 13, PASS) contains **no** `/admin`,
`/api/appointments` or `/api/admin/appointments` route.

## 7. `/booking` compatibility redirect

The former booking page is retired but the path still resolves: `[slug]/page.tsx`
issues `permanentRedirect("/contact")` for `slug === "booking"`, and `src/proxy.ts`
allows `/booking` through the middleware so the redirect can be served. `/booking`
is **not** in `src/config/seo-routes.json`, so it is neither indexable nor in the
sitemap.

## 8. Data-safety note

No customer data was destroyed. The booking-era migration script and schema were
removed from the working tree only; the deployment database (if any) was not
touched, and no destructive database operation was run.

## 9. Constraint honoured

No stage, commit, push, merge, rebase, reset, clean, stash or deploy was
performed. The deletions remain unstaged working-tree changes.
