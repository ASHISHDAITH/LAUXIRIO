# Phase 25 — SEO, accessibility and performance

## 1. Route inventory

Nine indexable public routes (`src/config/seo-routes.json`), plus three linked
journal article previews:

`/` · `/about` · `/services` · `/gallery` · `/artists` · `/experience` ·
`/journal` · `/contact` · `/privacy` (+ `/journal/[slug]`)

`/booking` is **not** indexable (permanent redirect to `/contact`, absent from the
sitemap). `/api/*` is disallowed in `robots.ts`
(`{ userAgent: "*", allow: "/", disallow: "/api/" }`).

## 2. Metadata

- Metadata is defined in `src/config/seo.ts` from the business/service/article
  data, with the shared route inventory in `src/config/seo-routes.json`. The
  config throws if the page-copy set and the route inventory diverge, so a route
  cannot silently lose its metadata.
- `src/lib/seo.ts` builds typed metadata and the `BeautySalon` JSON-LD from the
  verified business configuration (`src/config/business.ts`). No invented
  ratings, prices, hours, coordinates, staff or social profiles.
- `NEXT_PUBLIC_SITE_URL` controls absolute canonical / Open Graph / sitemap URLs.
  When it is unset, URL-dependent metadata is omitted rather than guessed.
- The retired booking-era pages (`/admin`, appointment routes) are gone from the
  metadata and route inventory.

## 3. SEO audit (strict) — PASS

Quality-gate category 10 runs
`node scripts/seo-audit.mjs --strict --base-url <url>`: **PASS**. It checks
**12 page records** (9 configured public routes + 3 linked journal articles) for
titles, descriptions, canonicals, one `<h1>`, heading order, image alts, internal
links, Open Graph/Twitter, JSON-LD, sitemap and robots. The `/admin` route
expectations were removed with the retirement; a stale `/admin` reference that had
briefly appeared was traced to a concurrent-edit race during an earlier gate run,
not to the application, and a clean re-run returned **0 errors**.

## 4. Accessibility (axe WCAG 2.2 AA) — PASS

Quality-gate category 6 runs `tests/e2e/accessibility.spec.ts` across the public
routes: **PASS** after the contrast fix (see the design audit §4.1). No axe rule
is disabled and no assertion is relaxed — the source was fixed.

Component-level accessibility carried into Phase 25:

- Skip link `<a class="skip-link" href="#main">` + `id="main" tabIndex={-1}` on
  every `<main>`.
- WhatsApp actions carry explicit `aria-label`s that include their visible text,
  and note that the link opens in a new tab.
- The decorative 3D scene has an accessible text description outside the canvas
  and an `aria-hidden` decorative layer.
- Reduced motion is honoured (a global rule collapses every duration to `0.01ms`).

**Manual screen-reader / focus-order acceptance remains OWNER/QA** and is not
claimed (see `production/MASTER_SCREEN_READER_CHECKLIST.md`).

## 5. Performance

- Homepage **JS transfer ≈ 426.7 KiB** against the **720 KiB** budget (lab
  measurement; the smoke suite's "Performance regression protection" enforces the
  budget).
- The WebGL scene is a client-only island, suspends rendering off-screen, respects
  reduced motion and uses lower DPR/antialiasing on mobile; the poster remains
  beneath it as the loading/WebGL fallback.
- Fonts are self-hosted via `next/font/google` (no runtime third-party request).
- Removing the booking form, React Hook Form, Zod and the `pg` driver reduced the
  client surface versus the booking-era build.

**Real-user Core Web Vitals remain NOT MEASURED** — the Phase 25 site ships no
RUM endpoint, and lab numbers are never field data
(`production/MASTER_TEST_MANIFEST.json`, `ownerBlocked`).

## 6. Security headers and CSP

- Headers (`scripts/verify-headers.mjs`): `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`,
  `Permissions-Policy` (camera/mic/geolocation/payment/usb off),
  `Strict-Transport-Security: max-age=63072000` (**bare** — no `includeSubDomains`
  or `preload`), and a **Report-Only** CSP. `X-Powered-By` is suppressed.
- CSP (gate category 9): **report-only**, `script-src 'self' 'unsafe-inline'`,
  `img-src 'self' data: blob:`, `connect-src 'self'`, `frame-ancestors 'none'`.
  The prior third-party image allowance (`images.unsplash.com`) and the booking
  `zod` caller are gone; the policy stays Report-Only pending a nonce /
  dynamic-rendering decision (**OWNER REQUIRED**).

## 7. Verification summary

| Check | Result |
|---|---|
| SEO strict audit | PASS (12 page records) |
| axe WCAG 2.2 AA | PASS |
| Security headers | PASS |
| CSP analysis | PASS (report-only) |
| Homepage JS transfer | ≈ 426.7 KiB / 720 KiB budget |
| Field Core Web Vitals | NOT MEASURED (owner) |
| Manual screen-reader | NOT RUN (owner) |
