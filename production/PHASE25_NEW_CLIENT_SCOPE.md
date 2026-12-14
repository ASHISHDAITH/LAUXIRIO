# Phase 25 — New client scope: premium website + WhatsApp + client-owned Supabase

## 1. The direction change

Phases 16–24 built and hardened a **salon-management platform**: an appointment
engine (availability calculation, idempotency keys, overlap constraints, admin
confirmation), a PostgreSQL schema and migration, a private `/admin` console, a
Redis-backed distributed rate limiter, email notifications, and a private-staging
Docker package.

Phase 25 corrects the scope. The client is buying a **premium salon website**,
not booking/CRM infrastructure. The deliverable is:

1. a **world-class premium marketing website** (the existing Next.js application,
   re-focused on presentation), and
2. **WhatsApp click-to-chat** as the primary, customer-initiated inquiry channel,
   and
3. a **client-owned Supabase project** used only as a public, read-only content
   backend (approved content, exposed through Row Level Security).

The appointment API, booking form, PostgreSQL application schema, admin booking
API, Redis rate limiting, slot availability, idempotency and payment/branch logic
are **removed**. Complexity that does not serve the website is a liability.

## 2. What the site is now

| Concern | Phase 16–24 | Phase 25 |
|---|---|---|
| Primary customer action | Fill in a booking form → pending request in PostgreSQL | **Send a WhatsApp enquiry** (no server state) |
| Persistent data | `appointments` table in the app's own Postgres | None held by the website |
| Content backend | Hard-coded `src/config/content.ts` | **Client-owned Supabase**, public read-only, RLS-gated; local config is the fallback |
| Admin surface | `/admin` console + `/api/admin/appointments` | None. The owner edits content in the Supabase Dashboard. |
| Rate limiting | In-process + shared-Redis adapters | Removed (no mutable API surface remains; only `GET /api/health`) |
| Notifications | Resend email on booking | Removed (WhatsApp is the channel) |
| Runtime services | Postgres + Redis via `docker-compose.staging.yml` | None required |

## 3. Retained and preserved

- The **brand identity** (`src/config/business.ts`) — owner-confirmed name and
  Seawoods address, the Google Maps **address search** (not a verified place pin).
- The **design language** — dark editorial luxury (obsidian/espresso/limestone/
  porcelain/bronze) on Cormorant Garamond + DM Sans.
- The **procedural WebGL hero sculpture** (`src/components/SalonHeroScene.tsx`,
  owned geometry) with its poster fallback and honest disclosure.
- The **original, project-owned SVG artwork** (`public/media/original/`) and its
  "Original studio artwork" disclosure.
- The **SEO/AEO/GEO framework**, route inventory, structured data rules, security
  headers and the single authoritative quality gate.
- **Honesty rules** — no invented prices, hours, staff, reviews, ratings or
  availability; unknown facts keep an explicit "not yet published" state.

## 4. Public route surface

Nine indexable routes (`src/config/seo-routes.json`):

`/` · `/about` · `/services` · `/gallery` · `/artists` · `/experience` ·
`/journal` · `/contact` · `/privacy`

Plus `/journal/[slug]` article previews, `/api/health` (coarse probe), and
`/og-image.png` / `/robots.txt` / `/sitemap.xml`. The retired `/booking` path is
served as a **permanent redirect to `/contact`** so existing links keep working;
it is not in the sitemap and not indexable.

## 5. Explicit non-goals

- No appointment booking, calendar, slot availability, payment or checkout.
- No user accounts, login or session cookies.
- No WhatsApp Business Cloud API, webhook, Twilio or messaging provider — only
  the customer-initiated `wa.me` click-to-chat link.
- No fabricated content of any kind.
- Not related to the Atelier Aurelia fine-jewellery project; nothing from that
  brief is mixed in here.

## 6. Constraints honoured

No stage, commit, push, merge, rebase, reset, clean, stash or deploy was
performed. No historical report was deleted. No old migration or customer data
was destroyed — the booking-era files were removed from the working tree only,
and the migration/schema documents remain in the repository history and in
`production/`.

See also: `PHASE25_BOOKING_COMPLEXITY_RETIREMENT.md`,
`PHASE25_WHATSAPP_INQUIRY_IMPLEMENTATION.md`,
`PHASE25_SUPABASE_ARCHITECTURE.md`, `PHASE25_FINAL_REPORT.md`.
