# LAUXIRIO — Velvet Salon and Spa

A premium ladies’ salon and spa marketing website built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, React Three Fiber, read-only Supabase, and Cloudflare Workers.

[![Free CI](https://github.com/ASHISHDAITH/LAUXIRIO/actions/workflows/free-ci.yml/badge.svg)](https://github.com/ASHISHDAITH/LAUXIRIO/actions/workflows/free-ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19.3.0-149ECA?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-3178C6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.3-06B6D4?logo=tailwindcss)
![Supabase](https://img.shields.io/badge/Supabase-Read--Only_RLS-3FCF8E?logo=supabase)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-OpenNext-F38020?logo=cloudflare)

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Application Routes](#application-routes)
- [Database & Content Architecture](#database--content-architecture)
- [WhatsApp Enquiry Flow](#whatsapp-enquiry-flow)
- [Testing & Quality Assurance](#testing--quality-assurance)
- [Security & Privacy](#security--privacy)
- [SEO, AEO, GEO, AIO & SXO](#seo-aeo-geo-aio--sxo)
- [Cloudflare Workers Deployment](#cloudflare-workers-deployment)
- [GitHub Contribution Workflow](#github-contribution-workflow)
- [Documentation Index](#documentation-index)
- [Current Project Status](#current-project-status)
- [Contributors & License](#contributors--license)

---

## Project Overview

**Velvet Salon and Spa** (`LAUXIRIO`) is a marketing website for a women-focused salon in Seawoods, Navi Mumbai. Following the Phase 25 architectural shift, the site intentionally operates without a booking engine, database writes, or admin portal:

- **Editorial luxury frontend** with a dark-luxury palette, `Cormorant Garamond` display typography, `DM Sans` UI/body typography, and a client-only procedural WebGL hero sculpture (`src/components/SalonHeroScene.tsx`).
- **WhatsApp-only customer conversion** via official `https://wa.me/<digits>?text=...` click-to-chat links resolved server-side.
- **Read-only Supabase content backend** protected by Row Level Security (`select`-only) with automatic per-section fallback to verified local configuration in `src/config/`.
- **Responsive, accessible, and search-ready** across desktop and mobile viewports with WCAG 2.2 AA checks and a 31-component Modern Search Cluster register.
- **Cloudflare Workers hosting** powered by `@opennextjs/cloudflare` and `wrangler.jsonc`.

---

## Key Features

- **Customer experience:** Editorial homepage, filterable ladies’ hair and beauty service menu (`/services`), lookbook with keyboard/touch lightbox (`/gallery`), service-specialty editorial page (`/artists`), studio ritual (`/experience`), journal previews (`/journal`), and direct WhatsApp enquiry (`/contact`).
- **Frontend & UI:** Next.js 16 App Router, Tailwind CSS 4 semantic tokens (`src/app/globals.css`), Lenis smooth scrolling synced with GSAP `ScrollTrigger`, `vhVideoPan` cinematic transitions, and viewport-aware procedural 3D WebGL scenes (`SalonHeroScene.tsx`, `HeroStrands.tsx`, `StudioChairCanvas.tsx`, `FinalParticles.tsx`) with `SalonModelLoader.tsx` `.glb` + procedural placeholder support.
- **Content management:** Client-owned Supabase tables edited directly in the Supabase dashboard, overlaid at request time with zero-empty-section local fallback in `src/config/content.ts` and `src/config/media.ts`.
- **Accessibility:** Semantic headings, visible focus rings, `aria-live` filter status announcements, keyboard-navigable lightbox, and automated axe-core WCAG 2.2 AA checks.
- **Security:** Response hardening headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, `Content-Security-Policy-Report-Only`), zero browser-exposed secrets, and `select`-only RLS policies.
- **Performance:** Next.js `getImageProps` optimization, below-the-fold lazy loading, hero preload, and mobile-scaled WebGL DPR.
- **Search discoverability:** Centralized metadata (`src/config/seo.ts`), route inventory (`src/config/seo-routes.json`), `BeautySalon` JSON-LD, `robots.txt`, `sitemap.xml`, and Modern Search Cluster audits.
- **Deployment & engineering quality:** Cloudflare Workers (`velvet-salon-spa`), GitHub Actions CI (`free-ci.yml`, `seo-check.yml`, `bundle-analysis.yml`), Vitest unit/integration tests, and Playwright E2E checks.

---

## Technology Stack

Versions verified against `package.json` and `package-lock.json`:

| Category | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| Framework | Next.js | `16.4.6` | App Router, SSR/SSG, metadata, API routes |
| UI Library | React / React DOM | `19.3.0` | Component rendering and client interactivity |
| Language | TypeScript | `5.9.3` | Static type checking (`tsc --noEmit`) |
| Styling | Tailwind CSS | `4.3.3` | Utility styling with semantic CSS design tokens |
| 3D / WebGL | Three.js / R3F / Drei | `0.187.0` / `9.8.2` / `10.7.9` | Procedural WebGL hero sculpture |
| Motion | Framer Motion / GSAP / Lenis | `14.14.0` / `3.15.1` / `1.3.28` | Editorial transitions and smooth scroll |
| Icons | Lucide React | `1.79.0` | UI iconography |
| Content Backend | `@supabase/supabase-js` | `2.120.0` | Public read-only content fetching |
| Hosting Adapter | `@opennextjs/cloudflare` / Wrangler | `1.21.0` / `4.173.1` | Cloudflare Workers build and deployment |
| Unit / Integration | Vitest | `5.1.2` | Unit and mocked route integration tests |
| E2E / Accessibility | Playwright / `@axe-core/playwright` | `1.66.0` / `4.14.1` | Browser, responsive, WebGL, and WCAG 2.2 AA tests |
| Linting | ESLint | `9.39.5` | Static code quality and Next.js lint rules |

---

## System Architecture

```mermaid
flowchart LR
    Browser["Customer Browser"] -->|"HTTPS"| CF["Cloudflare Workers (OpenNext)"]
    CF -->|"App Router SSR / SSG"| NextApp["Next.js 16 + React 19"]
    NextApp -->|"Read-only RLS (anon key)"| Supabase["Client-Owned Supabase"]
    NextApp -->|"Fallback when unconfigured"| LocalConfig["Local Fallback (src/config/)"]
    Browser -->|"Click-to-chat CTA"| WhatsApp["WhatsApp (wa.me)"]
    GH["GitHub Actions (free-ci.yml)"] -->|"Lint, Typecheck, Test, Build"| NextApp
```

---

## Project Structure

```text
LAUXIRIO/
├── .agents/                  # Agent skills and UI/SEO review instructions
├── .github/
│   ├── skills/               # Pinned discoverability & search cluster skills
│   └── workflows/            # GitHub Actions (free-ci.yml, seo-check.yml, search-visibility-daily.yml, bundle-analysis.yml)
├── docs/                     # Architecture, design system, media/SEO audits, phase notes
├── production/               # Historical phase reports and MASTER_TEST_MANIFEST.json
├── public/media/            # Raster campaign media; provenance in ASSET_REGISTER.md
├── scripts/                  # Quality gate, media audit, SEO audit, header & cluster scripts
├── src/
│   ├── app/                  # App Router pages, [slug], journal/[slug], /api/health, robots, sitemap
│   ├── components/           # UI components, 3D hero scene, WhatsApp CTAs, service/gallery explorers
│   ├── config/               # Local fallback content, media registry, business facts, SEO config
│   └── lib/                  # Supabase read-only server client, content/settings resolvers, WhatsApp helpers
├── supabase/migrations/      # Read-only RLS-gated SQL schema (0001_site_content.sql)
├── tests/                    # Vitest unit/integration tests and Playwright E2E specs
├── .env.example              # Environment variable template
├── open-next.config.ts       # OpenNext Cloudflare adapter configuration
└── wrangler.jsonc            # Cloudflare Workers deployment source of truth
```

---

## Getting Started

1. **Prerequisites:** Node.js `20.9+` and npm. No database is required for local development.
2. **Clone the repository:**
   ```powershell
   git clone https://github.com/ASHISHDAITH/LAUXIRIO.git
   Set-Location LAUXIRIO
   ```
3. **Install dependencies (reproducible):**
   ```powershell
   npm ci
   ```
4. **Configure local environment:**
   ```powershell
   Copy-Item .env.example .env
   ```
   Cross-platform (`bash`/`zsh`): `cp .env.example .env`
5. **Start the development server:**
   ```powershell
   npm run dev
   ```
6. **Open locally:** Visit `http://localhost:3000`.
7. **Production build:**
   ```powershell
   npm run build
   ```
8. **Production preview (Cloudflare Workers local runtime):**
   ```powershell
   npm run preview
   ```

---

## Environment Variables

Defined in [`.env.example`](./.env.example). Both Supabase and WhatsApp can remain unset during local development.

| Variable | Required | Scope | Purpose | Behavior When Unconfigured |
| :--- | :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Build-time (Prod) | Public | Canonical origin for metadata, JSON-LD, and sitemap | Falls back to localhost / relative origin warnings in SEO audit |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional | Public | Client-owned Supabase project URL | Uses local fallback content in `src/config/` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Optional | Public | Browser-safe anon key (RLS `select`-only) | Uses local fallback content in `src/config/` |
| `WHATSAPP_NUMBER` | Optional | Server-only | Verified international digits (fallback to `site_settings`) | Shows honest "WhatsApp not configured" state |
| `SALON_OPENING_HOURS` | Optional | Server-only | Published salon hours | Shows "not published" state |
| `SALON_CONTACT_EMAIL` | Optional | Server-only | Published contact email | Shows "not published" state |
| `SALON_CONTACT_PHONE` | Optional | Server-only | Published contact phone | Shows "not published" state |
| `SALON_INSTAGRAM_URL` | Optional | Server-only | Published Instagram profile URL | Omitted from UI |
| `NEXT_PUBLIC_LAUXIRIO_HERO_VIDEO_SRC` | Optional | Public | Local silent MP4/WebM hero loop path | Keeps still-image hero poster |
| `NEXT_PUBLIC_WEB_VITALS_ENDPOINT` | Optional | Public | Opt-in real-user Core Web Vitals endpoint | Reporting disabled |
| `ERROR_REPORTING_ENDPOINT` | Optional | Server-only | Opt-in error-boundary POST target | Logs minimal boundary + digest only |
| `ERROR_REPORTING_TOKEN` | Optional | Server-only | Bearer token for error reporting endpoint | Sent without auth header if unset |
| `WEB_VITALS_COLLECTION_ENABLED` | Optional | Server-only | Set to `"1"` to persist first-party vitals at `/api/vitals` | Discards with `204` |

---

## Application Routes

| Route | Type | Description |
| :--- | :--- | :--- |
| `/` | Static | Editorial homepage with WebGL sculpture, service highlights, and enquiry CTAs |
| `/services` | SSG | Filterable ladies’ hair and beauty service menu with category counts and `/contact` enquiry links |
| `/gallery` | SSG | Curated lookbook with keyboard/touch lightbox |
| `/artists` | SSG | Salon artist discipline profiles |
| `/experience` | SSG | Studio ritual and hospitality overview |
| `/about` | SSG | Brand philosophy and promise |
| `/journal` | SSG | Editorial journal index |
| `/journal/[slug]` | SSG | Editorial preview detail with related stories (`noindex` while draft) |
| `/contact` | SSG | Owner-confirmed Seawoods address, Google Maps business listing and WhatsApp CTA |
| `/privacy` | SSG | Zero-storage WhatsApp enquiry privacy summary |
| `/booking` | Redirect | **Retired** — permanent redirect to `/contact` |
| `/api/health` | Dynamic | Coarse health probe (`status`, `content`, `whatsapp`); never leaks credentials |
| `/robots.txt`, `/sitemap.xml`, `/og-image.png` | Static / Dynamic | Search crawler directives, sitemap, and Open Graph image |

---

## Database & Content Architecture

- **Client-owned Supabase:** Six read-only tables (`site_settings`, `services`, `gallery_items`, `team_members`, `testimonials`, `editorial_content`) defined in [`supabase/migrations/0001_site_content.sql`](./supabase/migrations/0001_site_content.sql).
- **Row Level Security:** Enabled on all tables with `select`-only policies (`published = true`; testimonials also require `publication_permission <> 'pending'`). `anon` and `authenticated` roles have no insert, update, or delete grants.
- **Content editing:** Managed directly in the Supabase dashboard/table editor—there is no `/admin` portal in this codebase.
- **Local fallback:** `src/lib/site-content.ts` and `src/lib/site-settings.ts` fall back per section to `src/config/content.ts` and `src/config/media.ts` so no section renders empty.

---

## WhatsApp Enquiry Flow

1. Server-side resolution in `src/lib/site-settings.ts`: `site_settings.whatsapp_number` (Supabase) → `WHATSAPP_NUMBER` (env) → `null`.
2. When configured, `src/components/WhatsAppInquiry.tsx` renders click-to-chat links (`https://wa.me/<digits>?text=<url-encoded>`) with `rel="noopener noreferrer"` using copy from `src/lib/whatsapp.ts`.
3. When unconfigured, the UI displays an honest `"WhatsApp not configured"` state. The website never stores, sends, or confirms enquiries on the user's behalf.

---

## Testing & Quality Assurance

| Script | Command | Scope |
| :--- | :--- | :--- |
| ESLint | `npm run lint` | Code and Next.js lint rules |
| TypeScript | `npm run typecheck` | Strict `tsc --noEmit` check |
| Unit & Integration | `npm run test` | Vitest suite (`tests/unit/`, `tests/integration/`) |
| Coverage | `npm run test:coverage` | Vitest V8 coverage report |
| E2E | `npm run test:e2e` | Playwright browser test suite |
| Production Build | `npm run build` | Next.js Turbopack production build |
| Media Audit | `npm run audit:media` | Audits media paths, dimensions, and rights → `docs/MEDIA_AUDIT.md` |
| SEO Audit | `npm run seo:audit` / `npm run seo:check` | Audits built server on port `3100` → `docs/SEO_AUDIT.md` |
| Header Verification | `npm run verify:headers` | Checks security headers & CSP against built server |
| Modern Search Cluster | `npm run search:cluster` / `npm run search:cluster:strict` | 31-component search readiness audit |
| Master Quality Gate | `npm run quality` | Runs 14 automated categories (`scripts/quality-gate.mjs`) → `production/MASTER_TEST_MANIFEST.json` |

> **Current vs. Historical Status:** Historical Phase 25 reports recorded 14/14 PASS in `npm run quality`. On the current `feat/umesh-ui-improvements` branch, `lint`, `typecheck`, `test` (28/28), `build`, axe WCAG 2.2 AA, responsive Playwright (9 widths), security headers, CSP, and strict SEO pass, while `webgl-verification` fails in headless Chromium on Windows and `audit:media` reports 15 pre-existing structural errors on Pexels placeholder entries in `src/config/media.ts`.

---

## Security & Privacy

- **Secret hygiene:** `.env*` (except `.env.example`), `*.pem`, `*.key`, `*.secret`, `*.bak`, and `.dev.vars*` are ignored by `.gitignore`. Only `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` may reach the browser.
- **Database hardening:** Supabase RLS restricts all public tables to `select`-only access on published rows.
- **HTTP headers (`next.config.ts`):** `poweredByHeader: false`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security`, and `Content-Security-Policy-Report-Only`.
- **Dependency audit:** `npm audit` is executed as part of `npm run quality`.
- **Privacy:** Zero website-side enquiry storage; WhatsApp conversations occur directly on the customer's device under WhatsApp's own terms.
- **Disclosure:** Report security issues privately to the repository maintainers via GitHub rather than opening public issues with exploit details.

---

## SEO, AEO, GEO, AIO & SXO

The repository maintains a 31-component Modern Search Cluster register in `src/config/modern-search-cluster.json`, grounded by [`aeo-foundation.md`](./aeo-foundation.md) and metadata in `src/config/seo.ts`. See [docs/MODERN_SEARCH_CLUSTER.md](./docs/MODERN_SEARCH_CLUSTER.md), [docs/AI_VISIBILITY_TRACKING.md](./docs/AI_VISIBILITY_TRACKING.md), and [docs/LOCAL_SEO_CHECKLIST.md](./docs/LOCAL_SEO_CHECKLIST.md) for details. External rankings and AI citations are not fabricated.

---

## Cloudflare Workers Deployment

Production deployment targets **Cloudflare Workers** via OpenNext (`open-next.config.ts` and `wrangler.jsonc`, Worker name: `velvet-salon-spa`). Vercel configuration has been removed and must not be reintroduced.

- `npm run preview`: Builds the OpenNext bundle and previews locally in the Cloudflare runtime (safe, local only).
- `npm run upload`: Builds and uploads the Worker to the authenticated Cloudflare account without publishing.
- `npm run deploy`: Builds and publishes the Worker to the authenticated Cloudflare account.

Ensure `NEXT_PUBLIC_SITE_URL` is set to the confirmed production origin before building for deployment.

---

## GitHub Contribution Workflow

```mermaid
flowchart LR
    Main["origin/main"] -->|"git checkout -b feat/..."| Branch["Feature Branch"]
    Branch -->|"Develop & run lint, typecheck, test, build"| PR["Open Pull Request -> main"]
    PR -->|"Free CI + Code Review"| Approved{"Approved?"}
    Approved -->|"Yes"| Merge["Merge to main"]
```

1. Sync from `origin/main` before branching (`feat/<scope>` or `fix/<scope>`).
2. Keep commits focused and run `npm run lint`, `npm run typecheck`, `npm run test`, and `npm run build` before pushing.
3. Open a Pull Request against `main` for review; never push directly to `main`.

---

## Documentation Index

| Category | Document |
| :--- | :--- |
| Architecture | [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md), [PROJECT_MEMORY.md](./PROJECT_MEMORY.md), [brain.md](./brain.md) |
| Development & Design | [docs/SALON_DESIGN_SYSTEM.md](./docs/SALON_DESIGN_SYSTEM.md), [docs/SALON_MOTION_SYSTEM.md](./docs/SALON_MOTION_SYSTEM.md), [AGENTS.md](./AGENTS.md) |
| Testing & Quality | [docs/QUALITY_REPORT.md](./docs/QUALITY_REPORT.md), [production/MASTER_TEST_MANIFEST.json](./production/MASTER_TEST_MANIFEST.json) |
| SEO & Discoverability | [docs/MODERN_SEARCH_CLUSTER.md](./docs/MODERN_SEARCH_CLUSTER.md), [docs/SEO_AUDIT.md](./docs/SEO_AUDIT.md), [docs/LOCAL_SEO_CHECKLIST.md](./docs/LOCAL_SEO_CHECKLIST.md), [aeo-foundation.md](./aeo-foundation.md) |
| Media & Rights | [ASSET_REGISTER.md](./ASSET_REGISTER.md), [docs/MEDIA_AUDIT.md](./docs/MEDIA_AUDIT.md), [docs/MEDIA_SHOT_LIST.md](./docs/MEDIA_SHOT_LIST.md), [docs/HERO_MEDIA.md](./docs/HERO_MEDIA.md) |
| Phase Reports | [docs/PHASE33_2_SERVICES_EXPERIENCE.md](./docs/PHASE33_2_SERVICES_EXPERIENCE.md), [docs/PHASE31_HOMEPAGE_REDESIGN.md](./docs/PHASE31_HOMEPAGE_REDESIGN.md), [production/PHASE25_FINAL_REPORT.md](./production/PHASE25_FINAL_REPORT.md) |

---

## Current Project Status

- **Implemented features:** Complete marketing routes, dark-luxury design system, procedural WebGL hero, accessible `/services` category explorer, lookbook lightbox, read-only Supabase integration with local fallback, WhatsApp click-to-chat flow, and Cloudflare Workers configuration.
- **Verified engineering results:** `npm run lint` (0 errors), `npm run typecheck` (0 errors), `npm run test` (28/28 passed), and `npm run build` (19 static pages) pass cleanly.
- **Known technical issues:** `tests/e2e/webgl.spec.ts` fails in headless Chromium on Windows (`8 failed, 2 passed`), and `npm run audit:media` reports 15 pre-existing structural errors on Pexels placeholder entries in `src/config/media.ts`.
- **Owner configuration pending:** Verified WhatsApp number, client Supabase project URL & publishable key, confirmed `NEXT_PUBLIC_SITE_URL`, and CSP enforcement decision (`Report-Only` vs. enforced).
- **Media & business details pending:** Owner-approved photography (with rights/consent evidence), telephone, email, staff identities, and service prices/durations. Listed hours are daily 11:30 AM–8:00 PM.

---

## Contributors & License

- **Contributors:** See the [LAUXIRIO Contributors Graph](https://github.com/ASHISHDAITH/LAUXIRIO/graphs/contributors).
- **Business identity:** Velvet Salon and Spa — Shop No. 4, Krishna Changa Naik Marg, Seawoods West, Sector 44A, Seawoods, Navi Mumbai, Maharashtra 400706, India (`src/config/business.ts`).
- **License:** No software `LICENSE` file is currently defined in this repository; licensing terms have not been specified by the repository owner.
