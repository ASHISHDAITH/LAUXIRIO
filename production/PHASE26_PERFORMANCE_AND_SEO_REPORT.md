# Phase 26 — Performance & SEO report (26F)

## 1. Performance

### 1.1 Regression tripwire

The smoke suite's "Performance regression protection" group measures the
homepage's total JavaScript transfer against a **720 KiB** budget and confirms
the hero's critical image is actually served.

Phase 26 run: **`[perf] homepage JavaScript transfer: 426.7 KiB`** — comfortably
inside budget (2 tests passed). (Same figure as Phase 25: Phase 26 added no
bundle weight — it renamed CSS classes and added one already-existing component
instantiation.)

### 1.2 Practices in place

- **Next image optimisation:** `next/image` with explicit `sizes` on every
  placement; `quality={90}` on the hero poster; `priority` on the hero.
- **Layout stability:** images declare intrinsic size or use `fill` inside a
  sized container; the preloader reserves the first view to avoid a flash.
- **Client components minimised:** `WhatsAppInquiry`, `InquiryComposer`,
  `InquiryProvider`, `MobileInquiryBar`, `HeroScene`, `HeroCampaignMedia`,
  `Preloader`, `WebVitals` are client; the pages themselves render on the server.
- **WebGL readiness preserved:** `HeroScene` dynamically imports
  `SalonHeroScene` with `ssr: false` and a `role="status"` loading placeholder;
  the scene publishes `data-scene-status` (`booting | ready | fallback |
  webgl-failed | timeout`), stops rendering when off-screen or hidden, and falls
  back to a poster on failure. 10 WebGL tests pass.
- **Video gated:** `HeroCampaignMedia` only mounts a `<video>` when no
  reduced-motion preference and no `saveData`/slow-2g/2g conditions apply.
- **No heavy additions:** no new dependency was added in Phase 26; `npm audit`
  reports 0 vulnerabilities.
- **Reduced motion:** animated reveals and scene animation are suppressed under
  `prefers-reduced-motion`.

### 1.3 Honest limits

Real-user Core Web Vitals are **NOT MEASURED** — no field-metrics (RUM) endpoint
ships with the site (`NEXT_PUBLIC_WEB_VITALS_ENDPOINT` is unset by default). All
figures above are lab/structural.

## 2. SEO

### 2.1 Strict audit

`node scripts/seo-audit.mjs --strict` (gate category 10): **PASS** — 12 page
records checked (9 configured public routes + 3 linked journal articles):

- **0 errors, 0 warnings, 0 recommendations.**
- **1 configuration notice:** `NEXT_PUBLIC_SITE_URL` is not configured, so
  absolute canonicals, social URLs, business URLs and sitemap entries are omitted
  in this local audit. This is an owner-configuration item, not a defect.

### 2.2 What is implemented

- **Titles / descriptions** per route via `getPageMetadata` (`src/lib/seo.ts`),
  built from `src/config/seo-routes.json` (9 indexable routes; `/booking`
  excluded).
- **Canonicals** derived from the validated `NEXT_PUBLIC_SITE_URL` origin.
- **Open Graph / Twitter** tags, plus a generated `og-image.png` (1200×630)
  whose footer reads "ILLUSTRATIVE SALON CONCEPT" — accurate disclosure.
- **robots.txt / sitemap.xml:** robots allows `/` and disallows `/api/`; sitemap
  lists indexable routes + journal articles.
- **Local-business structured data:** `createBusinessStructuredData()` emits a
  `BeautySalon` + `WebSite` `@graph` from verified facts only (name + the
  owner-confirmed Seawoods address; the Maps URL is an address search, not a
  claimed place pin). No invented phone, hours, price or rating.
- **No retired-booking references in active metadata:** active titles/descriptions
  describe the WhatsApp enquiry path, not booking.

### 2.3 Search-cluster strict audit

`npm run search:cluster:strict`: **PASS**, exit 0 — **31/31 components
assessed**, `{ PASS: 1, PARTIAL: 20, FAIL: 0, "OWNER ACTION": 6,
"NOT MEASURED": 4, "NOT APPLICABLE": 0 }`. No FAIL.

### 2.4 Honest limits

Impressions, rankings, Core Web Vitals field data, backlinks and AI-citation
outcomes are outside a code-only audit and were not measured.

## 3. Phase 26 effect

No performance or SEO regression: the only code changes were presentational
class renames and one added enquiry link. The homepage transfer, all SEO strict
records and the search-cluster assessment are unchanged from Phase 25 within
noise, with **zero** new errors or warnings.
