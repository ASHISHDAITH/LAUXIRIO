# Velvet Salon and Spa

A premium, unisex salon website built with Next.js 16, React 19, TypeScript, Tailwind CSS 4 and React Three Fiber. Its public identity and Seawoods address are owner-confirmed; other operational details remain pending. The site is a **marketing website**, not a booking platform: the only customer conversion path is a **WhatsApp click-to-chat** enquiry, and approved content is read from a **client-owned, public-read-only Supabase** project.

## Phase 25 model (current)

- **No booking system.** The appointment API, booking form, PostgreSQL
  application schema, `/admin` console, Redis rate limiting and email
  notifications were removed. `/booking` permanently redirects to `/contact`.
- **WhatsApp is the inquiry channel.** CTAs use the official click-to-chat link
  (`https://wa.me/<number>?text=…`). The verified number is resolved server-side
  (Supabase `site_settings` → server-only `WHATSAPP_NUMBER` → none) and handed to
  the client as a prop. With no verified number the UI shows an honest "not
  configured" state — no number is ever invented.
- **Client-owned Supabase** holds approved website content (settings, services,
  lookbook, team, testimonials, editorial) as public, read-only, RLS-gated rows.
  If Supabase is unconfigured or unavailable the site falls back to the verified
  local content in `src/config/`, so no section ever renders empty.

## Routes

- `/` — editorial homepage
- `/about`, `/services`, `/gallery`, `/artists`, `/experience`, `/journal`
- `/journal/[slug]` — editorial preview detail with related stories
- `/contact` — owner-confirmed salon address, Google Maps address search and the WhatsApp enquiry actions; phone, email and opening hours remain unavailable
- `/privacy` — privacy summary for the WhatsApp enquiry model (no website-side storage)
- `/booking` — retired; served as a permanent redirect to `/contact`
- `/api/health` — coarse health probe (never leaks connection details); reports `whatsapp=unconfigured` until a number is supplied

## Development

Requirements: Node.js 20.9+. No database is required to run the site: with the
client-owned services unset it falls back to the verified local content in
`src/config/` and shows an honest "not configured" enquiry state.

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Environment variables (see [`.env.example`](./.env.example)):

- `NEXT_PUBLIC_SITE_URL` — actual canonical production origin, set **before building** for absolute metadata, structured data and sitemap URLs
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — the client-owned Supabase project (approved content backend). Only the **publishable (anon)** key belongs here: it is browser-safe and is protected by Row Level Security. Never put a service-role/secret key in a `NEXT_PUBLIC_*` variable, and never commit a service-role key at all.
- `WHATSAPP_NUMBER` — server-only verified client number in international format, **digits only** (no `+`, spaces, brackets or dashes). The preferred source of truth is the public `site_settings.whatsapp_number` row in Supabase; this variable is the fallback.

Optional:

- `SALON_OPENING_HOURS`, `SALON_CONTACT_EMAIL`, `SALON_CONTACT_PHONE`, `SALON_INSTAGRAM_URL` — each is shown only when supplied; otherwise the site keeps its honest "not published" state
- `NEXT_PUBLIC_WEB_VITALS_ENDPOINT` — opt-in real-user Core Web Vitals endpoint (off by default)
- `ERROR_REPORTING_ENDPOINT`, `ERROR_REPORTING_TOKEN` — opt-in error-boundary reporting (off by default)

Never commit `.env` or paste secret values into source files. The publishable Supabase key is the only Supabase credential that may reach the browser, and it is safe **only** because every exposed table has Row Level Security enabled with select-only policies.

## Production hosting (Cloudflare Workers)

Production hosting is on **Cloudflare Workers** using the OpenNext adapter. The repository's deployment source of truth is `wrangler.jsonc` (Worker name: `velvet-salon-spa`). Use the Cloudflare Wrangler scripts in `package.json`:

- `npm run preview` builds the OpenNext Worker and runs it in the local Cloudflare runtime.
- `npm run deploy` builds and deploys the Worker to the authenticated Cloudflare account.
- `npm run upload` builds and uploads the Worker without publishing it.

The Vercel project has been removed by the owner. Do not add Vercel project configuration, Vercel deployment workflows or Vercel hosting instructions. Keep Cloudflare configuration and the existing provider-neutral GitHub quality workflows. The production Worker hostname/custom domain is not recorded here; set `NEXT_PUBLIC_SITE_URL` only to the confirmed public production URL, never to a guessed `workers.dev` address.

## Inquiry model (WhatsApp)

The only customer conversion path is a WhatsApp **click-to-chat** enquiry.

1. The verified number is resolved server-side in `src/lib/site-settings.ts`: Supabase `site_settings.whatsapp_number` → server-only `WHATSAPP_NUMBER` → none.
2. When a verified number exists, the CTAs (`src/components/WhatsAppInquiry.tsx`) open `https://wa.me/<digits>?text=<url-encoded message>` in a new tab with `rel="noopener noreferrer"`. Message copy is authored in `src/lib/whatsapp.ts`.
3. When no verified number exists, the UI renders an honest "WhatsApp not configured" note instead of a guessed or dummy link. No number — and no claim that an enquiry was delivered — is ever fabricated.
4. There is no WhatsApp Business API, no webhook, no Twilio integration and no website-side storage: the customer sends the message from their own device.

## Content backend (Supabase, read-only)

Approved content lives in a **client-owned** Supabase project and is read at request
time. `src/lib/supabase/server.ts` builds a read-only client from the publishable
key; `src/lib/site-content.ts` maps rows into the site's service/gallery/artist
models with a **per-section fallback** to `src/config/media.ts` +
`src/config/content.ts`, so no section ever renders empty. Settings resolve with
the same fallback shape in `src/lib/site-settings.ts`.

Schema and security:

- Six tables (`site_settings`, `services`, `gallery_items`, `team_members`, `testimonials`, `editorial_content`) are defined in [`supabase/migrations/0001_site_content.sql`](./supabase/migrations/0001_site_content.sql).
- Row Level Security is enabled on every table with **select-only** policies (public rows must be `published = true`; testimonials additionally require `publication_permission <> 'pending'`). Anonymous writes are impossible.
- Only `select` is granted to `anon` and `authenticated`; no insert/update/delete grants exist. Verify the policies and the granted privileges in the Supabase dashboard before launch, and run the Security Advisors.

There is deliberately **no admin portal**: content is edited in the Supabase dashboard/table editor by the client.

## Media and content readiness

All 22 public placements use **original, project-owned SVG artwork** authored in this repository (`scripts/generate-original-media.mjs` → `public/media/original/*.svg`; 14 distinct files reused across 22 placements). There is **no third-party rights holder** and **no identifiable person, premises or trademark** in any placement, so no model/property release is required. The 14 previous Pexels references and 8 Unsplash placeholders are **removed from public usage** and kept only as an audit archive in [ASSET_REGISTER.md](./ASSET_REGISTER.md) (nothing was deleted). Image metadata and rights status are centralized in `src/config/media.ts`; page copy remains in `src/config/content.ts`. The photography brief is in [docs/MEDIA_SHOT_LIST.md](./docs/MEDIA_SHOT_LIST.md) and the creative guidance in [docs/MEDIA_ART_DIRECTION.md](./docs/MEDIA_ART_DIRECTION.md). Run `npm run audit:media` to check local paths, metadata, repeated sources, rights evidence and video configuration; the current report is [docs/MEDIA_AUDIT.md](./docs/MEDIA_AUDIT.md). The optional hero video remains unconfigured. Media disclosures now read "Original studio artwork" and are accurate; if the owner later supplies real photography, each swap must carry documented rights/consent evidence before any status changes. See `production/PHASE22_MEDIA_CLEARANCE_FINAL.md`.

## Business identity and location

The public business name and formatted postal address are owner-confirmed and centralized in `src/config/business.ts`. The address is Shop No. 4, Krishna Changa Naik Marg, Seawoods West, Sector 44A, Seawoods, Navi Mumbai, Maharashtra 400706, India. “Get Directions” opens a Google Maps search for that address; it is not represented as a verified business-place pin. The configured `BeautySalon` JSON-LD contains only that confirmed name/address and Maps search URL. Telephone, email, opening hours, staff identities, service durations/prices and production domain remain unconfirmed and are not invented. The repository has no `LICENSE`; choose a license before reusing or distributing its code.

## Commands

```powershell
npm run lint
npm run typecheck
npm run test
npm run quality
npm run build
npm run start
npm run audit:media
npm run seo:audit
npm run seo:check
```

`npm run quality` (`scripts/quality-gate.mjs`) is the single authoritative gate. It runs fourteen categories — ESLint, TypeScript, unit tests, integration tests, live API contract tests, accessibility (axe WCAG 2.2 AA), `npm audit`, security headers, CSP analysis, the strict SEO audit, responsive Playwright (nine widths), WebGL verification, the production build and a production-server smoke test — writes `production/MASTER_TEST_MANIFEST.json`, and exits `1` on any application failure or `2` on any infrastructure failure (never `|| true`). The current result is **14/14 PASS, exit 0**; the Phase 25 report is `production/PHASE25_FINAL_REPORT.md`.

`npm run audit:media` writes `docs/MEDIA_AUDIT.md`. All 22 public placements are now first-party original artwork, so it exits **0**; it would exit 1 only if a structural error or an unverified/unsourced asset were reintroduced.

The SEO commands inspect a built local site; start it first with `npm run start -- --hostname 127.0.0.1 --port 3100`. They write `docs/SEO_AUDIT.md`. `seo:check` fails on technical errors. Title/description length guidance is reported as a recommendation, and a missing production origin is reported without substituting a made-up domain. GitHub Actions performs lint, build and the same route/schema/sitemap/robots checks on relevant pull requests and pushes to `main`.

The pinned MIT `discoverability` skill is installed at `.github/skills/discoverability/`; its upstream files and revision are recorded in `UPSTREAM.md`. Copilot instructions require it on relevant content and SEO changes. Metadata is maintained in `src/config/seo.ts`; the shared route inventory is `src/config/seo-routes.json`. Draft journal articles remain noindex and out of the sitemap until approved. `NEXT_PUBLIC_SITE_URL` is still not set to a verified production domain.


## Homepage hero update

The homepage keeps its full-bleed, locally optimized hero poster (original project-owned artwork) and optional hero-video behavior, and places a procedurally generated WebGL sculpture (`src/components/SalonHeroScene.tsx`, owned geometry) in the framed hero visual. The earlier `public/models/salon-colour-session.glb` is no longer loaded; it was a stylized procedural concept scene with no skeletal rig or embedded animation clips. Motion is limited to subtle camera drift/parallax and minimal ambient dust. The poster remains behind the scene and is visible during loading or when WebGL rendering fails. The visible disclosure now reads "Original studio artwork" — the imagery depicts no real person, premises or client result, and there are no third-party rights to clear. The 3D scene is client-only, suspends continuous rendering outside the viewport, supports reduced motion, and uses lower DPR/antialiasing on mobile. The responsive hero puts the enquiry and menu actions before the sculpture on small screens. Replace the poster only with owner-approved Velvet Salon and Spa campaign photography, and record the rights/consent evidence for any such swap.

## Phase 2 content and experience

The services, lookbook, artist profiles and journal use shared data/configuration, overlaid at request time by Supabase rows when the client project is configured. The site does not invent service prices, durations, staff identities or publication dates. The lookbook lightbox supports keyboard controls, focus management and touch swipes. Journal pieces are original draft previews pending owner review. Replace the illustrative media and approve editorial copy before launch.

## Hero campaign video (optional)

The homepage hero supports an optional silent MP4 or WebM campaign loop. Keep `NEXT_PUBLIC_LAUXIRIO_HERO_VIDEO_SRC` unset to use the poster image only. For setup, recommended export settings, reduced-motion behavior and licensing records, see [docs/HERO_MEDIA.md](./docs/HERO_MEDIA.md). The video must be owned by Velvet Salon and Spa or cleared for commercial website use; do not publish stock previews or watermarked footage.

## Modern Search Cluster

The five-system internal framework (SEO, AEO, GEO, AIO and SXO) has a 31-component register in `src/config/modern-search-cluster.json`. Copilot guidance loads the project master skill for relevant changes. Selected MIT AEO Toolkit skills and attribution are kept under `.github/skills/`.

```powershell
npm run search:cluster
npm run search:cluster:strict
```

The first command generates `docs/MODERN_SEARCH_CLUSTER_AUDIT.md` and JSON. The strict command fails only for concrete technical FAIL results. OWNER ACTION and NOT MEASURED statuses are expected until real business/account evidence is available. GitHub Actions runs these checks on relevant PRs/pushes, weekly and manually, and uploads the reports as an artifact.

Read `docs/MODERN_SEARCH_CLUSTER.md` for the 31 components, `docs/AI_VISIBILITY_TRACKING.md` for evidence capture, `docs/LOCAL_SEO_CHECKLIST.md` for owner actions and `docs/SEARCH_PERFORMANCE_SETUP.md` for optional Search Console/Bing setup. This is an internal engineering checklist, not a search ranking score; external citations and search performance are not fabricated.
## AEO brand context

`aeo-foundation.md` is the single AEO context file used by specialist Agent Skills. It references verified business/service facts and clearly labels customer/persona assumptions and unmeasured external visibility.

## Phase 25 — premium website, WhatsApp inquiries & client-owned Supabase

The project direction changed in Phase 25: the client is buying a **premium marketing website**, not a booking platform. The appointment API, booking form, PostgreSQL application schema, `/admin` console, Redis rate limiting and email notifications were all retired; the only customer conversion path is a **WhatsApp click-to-chat** enquiry, and approved content is read from a **client-owned, public-read-only Supabase** project. `/booking` permanently redirects to `/contact`. See `production/PHASE25_NEW_CLIENT_SCOPE.md` and `production/PHASE25_BOOKING_COMPLEXITY_RETIREMENT.md`.

Statuses: **ENGINEERING PASS · WEBSITE DELIVERED · OWNER CONFIGURATION PENDING.** `npm run quality` reports **14/14 categories PASS, exit 0** and writes `production/MASTER_TEST_MANIFEST.json` (mirrored at `production/PHASE25_TEST_MANIFEST.json`). Owner-blocked / unmeasured items: the verified WhatsApp number, the client Supabase project URL + publishable key, real-user Core Web Vitals (no RUM endpoint), the CSP enforcement decision (stays Report-Only) and manual screen-reader acceptance. Nothing fabricated was shipped — no number, no content, no false delivery claim. No stage, commit, push, merge, rebase or deploy was performed. The full Phase 25 report set lives under `production/PHASE25_*.md`; see `production/PHASE25_FINAL_REPORT.md`.
