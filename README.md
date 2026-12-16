# Velvet Salon and Spa

A luxury unisex salon website built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS 4**, and **React Three Fiber**, deployed on **Cloudflare Workers** via OpenNext.

The site is a **marketing website**, not a booking platform: the only customer conversion path is a **WhatsApp click-to-chat** enquiry, and approved content is read from a **client-owned, public read-only Supabase** project with full local fallback in `src/config/`.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Routes](#routes)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [Production Hosting (Cloudflare Workers)](#production-hosting-cloudflare-workers)
- [WhatsApp Inquiry Model](#whatsapp-inquiry-model)
- [Content Backend (Supabase, Read-Only)](#content-backend-supabase-read-only)
- [Media & Visual Assets](#media--visual-assets)
- [SEO, AEO & Modern Search Cluster](#seo-aeo--modern-search-cluster)
- [Scripts & Quality Gates](#scripts--quality-gates)
- [Business Identity & Location](#business-identity--location)

---

## Architecture Overview

- **Marketing-only model (Phase 25+):** No booking form, appointment API, PostgreSQL application schema, `/admin` console, Redis rate limiting, or email notifications. `/booking` permanently redirects to `/contact`.
- **WhatsApp click-to-chat:** Verified number is resolved server-side (`site_settings.whatsapp_number` → `WHATSAPP_NUMBER` → none) and passed to client CTAs. When unconfigured, the UI displays an honest "not configured" state—no number is ever invented.
- **Read-only Supabase with local fallback:** Approved content (settings, services, lookbook, team, testimonials, editorial) is read at request time via RLS-gated `select`-only policies. If Supabase is unconfigured or unavailable, `src/lib/site-content.ts` and `src/lib/site-settings.ts` fall back per section to `src/config/`.

---

## Routes

| Route | Purpose |
| :--- | :--- |
| `/` | Editorial homepage with full-bleed poster, optional hero video, and procedural WebGL sculpture (`src/components/SalonHeroScene.tsx`) |
| `/services` | Unisex hair, beauty, and grooming menu with accessible category filtering and direct enquiry links |
| `/gallery` | Lookbook explorer with keyboard/touch lightbox |
| `/artists`, `/experience`, `/about` | Studio overview, artist placeholders, and salon ritual |
| `/journal`, `/journal/[slug]` | Editorial previews (drafts remain `noindex` and excluded from sitemap until approved) |
| `/contact` | Owner-confirmed Seawoods address, Google Maps search link, and WhatsApp enquiry actions |
| `/privacy` | Privacy summary for the zero-storage WhatsApp enquiry model |
| `/booking` | Retired — permanently redirects to `/contact` |
| `/api/health` | Coarse health probe (never leaks connection details) |

---

## Quick Start

**Requirements:** Node.js `20.9+` and npm. No database is required to run locally—when external services are unset, the app uses verified local fallback content in `src/config/`.

```powershell
Copy-Item .env.example .env
npm ci
npm run dev
```

Open `http://localhost:3000`.

---

## Environment Variables

See [`.env.example`](./.env.example) for the complete template. Never commit `.env` or place service-role keys in `NEXT_PUBLIC_*` variables.

| Variable | Scope | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Build-time | Canonical production origin for absolute metadata, JSON-LD, and sitemap URLs |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Client-owned Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Browser-safe publishable (anon) key protected by RLS `select`-only policies |
| `WHATSAPP_NUMBER` | Server-only | Verified international number, **digits only** (fallback when `site_settings.whatsapp_number` is unset) |
| `SALON_OPENING_HOURS`, `SALON_CONTACT_EMAIL`, `SALON_CONTACT_PHONE`, `SALON_INSTAGRAM_URL` | Server-only (Optional) | Shown only when supplied; otherwise keeps an honest "not published" state |
| `NEXT_PUBLIC_LAUXIRIO_HERO_VIDEO_SRC` | Public (Optional) | Path to silent MP4/WebM hero loop (see [docs/HERO_MEDIA.md](./docs/HERO_MEDIA.md)) |
| `NEXT_PUBLIC_WEB_VITALS_ENDPOINT` | Public (Optional) | Opt-in real-user Core Web Vitals endpoint (off by default) |
| `ERROR_REPORTING_ENDPOINT`, `ERROR_REPORTING_TOKEN` | Server-only (Optional) | Opt-in error-boundary reporting (off by default) |

---

## Project Structure

```text
├── src/
│   ├── app/                  # Next.js App Router pages, [slug], journal/[slug], /api/health, robots, sitemap
│   ├── components/           # UI, 3D WebGL scene, WhatsApp CTAs, interactive service/gallery explorers
│   ├── config/               # Local fallback content, media registry, business identity, SEO & route config
│   └── lib/                  # Server-side Supabase client, content/settings resolvers, WhatsApp helpers
├── public/media/original/    # First-party original SVG studio artwork
├── supabase/migrations/      # Read-only RLS-gated schema (0001_site_content.sql)
├── scripts/                  # Quality gate, media audit, SEO audit, header verification, search cluster
├── tests/                    # Vitest unit/integration tests and Playwright + axe-core E2E specs
├── docs/                     # Design system, media/SEO audits, shot lists, phase documentation
├── production/               # Phase reports and MASTER_TEST_MANIFEST.json
├── open-next.config.ts       # OpenNext Cloudflare adapter configuration
└── wrangler.jsonc            # Cloudflare Workers deployment source of truth
```

---

## Production Hosting (Cloudflare Workers)

Production hosting runs on **Cloudflare Workers** using `@opennextjs/cloudflare` (`wrangler.jsonc`, Worker name: `velvet-salon-spa`). Vercel configuration has been removed; keep Cloudflare and provider-neutral GitHub workflows.

```powershell
npm run preview   # Build OpenNext Worker and preview in local Cloudflare runtime
npm run deploy    # Build and deploy Worker to authenticated Cloudflare account
npm run upload    # Build and upload Worker without publishing
```

Set `NEXT_PUBLIC_SITE_URL` only to the confirmed public production URL—never to a guessed `workers.dev` address.

---

## WhatsApp Inquiry Model

1. Verified number resolves server-side in `src/lib/site-settings.ts` (`site_settings.whatsapp_number` → `WHATSAPP_NUMBER` → none).
2. CTAs in `src/components/WhatsAppInquiry.tsx` open `https://wa.me/<digits>?text=<url-encoded>` (`rel="noopener noreferrer"`) using message templates from `src/lib/whatsapp.ts`.
3. Without a verified number, the UI renders an honest "WhatsApp not configured" note. There is no WhatsApp Business API, webhook, Twilio integration, or website-side storage.

---

## Content Backend (Supabase, Read-Only)

- Schema: [`supabase/migrations/0001_site_content.sql`](./supabase/migrations/0001_site_content.sql) defines 6 tables (`site_settings`, `services`, `gallery_items`, `team_members`, `testimonials`, `editorial_content`).
- Security: Row Level Security is enabled with **`select`-only** policies (`published = true`; testimonials also require `publication_permission <> 'pending'`). `anon` and `authenticated` have no insert, update, or delete grants.
- No admin portal exists in the app; content is managed directly in the Supabase dashboard.

---

## Media & Visual Assets

- Public placements use **original, project-owned SVG artwork** (`scripts/generate-original-media.mjs` → `public/media/original/*.svg`) with disclosures reading `"Original studio artwork"`.
- Historical stock references are archived in [ASSET_REGISTER.md](./ASSET_REGISTER.md). See [docs/MEDIA_SHOT_LIST.md](./docs/MEDIA_SHOT_LIST.md), [docs/MEDIA_ART_DIRECTION.md](./docs/MEDIA_ART_DIRECTION.md), and [docs/MEDIA_AUDIT.md](./docs/MEDIA_AUDIT.md).
- Any replacement with real salon photography requires documented rights and consent evidence before changing asset status.

---

## SEO, AEO & Modern Search Cluster

- Metadata and route inventory live in `src/config/seo.ts` and `src/config/seo-routes.json`.
- AEO brand context is maintained in [`aeo-foundation.md`](./aeo-foundation.md).
- The 31-component Modern Search Cluster register (`SEO`, `AEO`, `GEO`, `AIO`, `SXO`) lives in `src/config/modern-search-cluster.json` (see [docs/MODERN_SEARCH_CLUSTER.md](./docs/MODERN_SEARCH_CLUSTER.md)).

---

## Scripts & Quality Gates

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Next.js Turbopack dev server |
| `npm run build` / `npm run start` | Build and serve production Next.js app |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript compiler check (`tsc --noEmit`) |
| `npm run test` | Run Vitest unit & integration tests |
| `npm run quality` | Run the 14-category master gate (`scripts/quality-gate.mjs`) → `production/MASTER_TEST_MANIFEST.json` |
| `npm run audit:media` | Audit media paths, metadata, and rights → `docs/MEDIA_AUDIT.md` |
| `npm run seo:audit` / `npm run seo:check` | Audit built local site (`--port 3100`) → `docs/SEO_AUDIT.md` |
| `npm run search:cluster` / `npm run search:cluster:strict` | Audit Modern Search Cluster → `docs/MODERN_SEARCH_CLUSTER_AUDIT.md` |

---

## Business Identity & Location

Confirmed details are centralized in `src/config/business.ts`:

- **Name:** Velvet Salon and Spa
- **Address:** Shop No. 4, Krishna Changa Naik Marg, Seawoods West, Sector 44A, Seawoods, Navi Mumbai, Maharashtra 400706, India
- **Directions:** Links open a Google Maps search for the confirmed postal address.
- **Pending details:** Telephone, email, opening hours, staff identities, service prices/durations, and production domain remain unconfirmed and are never fabricated.
- **License:** No repository `LICENSE` is currently defined; choose a license before external redistribution.
