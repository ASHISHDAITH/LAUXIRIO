# Phase 28 — Final launch report

Velvet Salon and Spa · Production Activation & Final Launch Verification.

Prepared for the development team. Client-facing guide:
`production/PHASE28_CLIENT_HANDOVER.md`.

---

## 1. Final production readiness status

**Classification: A — CLIENT-REVIEW-READY.**

The website is complete, polished and fully verified in a local build. It **cannot**
be classified **B — production-ready** because required client configuration is
still missing: the verified WhatsApp number, the Supabase project credentials plus
migration authorization, the production web address, and deployment authorization
have **not** been supplied. No deployment was performed or authorized.

| Required condition for status B | State |
|---|---|
| Verified WhatsApp number supplied | **MISSING** |
| Supabase URL + publishable key supplied | **MISSING** |
| Migration explicitly authorized + applied | **NOT AUTHORIZED / NOT APPLIED** |
| Production site URL configured | **MISSING** |
| Deployment authorization | **NOT PROVIDED** |

Status **C — deployed and verified** is not applicable (no deployment).

Nothing was invented to close the gap. Every missing item is listed in §12.

---

## 2. WhatsApp activation results

- **Number status: NOT CONFIGURED.** No `.env` file exists (only `.env.example`),
  and no Supabase project is configured, so no verified number is available. The
  number was **not** invented, guessed or placeholder-ed.
- **Behaviour shipped:** every enquiry action renders the honest "not configured"
  state; no broken or dummy `wa.me` link is emitted.
- **Eight required surfaces verified in source and by tests:**
  1. Homepage hero button + enquiry band — `WhatsAppInquiry` (`src/app/page.tsx`).
  2. General enquiry — `whatsappMessages.home`.
  3. Service-specific enquiry — `whatsappMessages.service(title)` on each service card (`src/components/InteractiveSections.tsx`).
  4. Contact page — `WhatsAppInquiry` + `InquiryComposer` (`src/app/[slug]/page.tsx`, `/contact`).
  5. Experience page — dedicated CTA (`src/app/[slug]/page.tsx`, `/experience`).
  6. Mobile navigation — `mobile-nav-inquiry` (`src/components/SiteChrome.tsx`).
  7. Footer — `footer-inquiry` (`src/components/SiteChrome.tsx`).
  8. Unconfigured behaviour — honest note / null (unit + integration tests).
- **Link generation verified live (no message sent), against the real module:**

  ```
  normalize("+91 98765 43210")        -> 919876543210
  normalize("0091 98765 43210")       -> 919876543210   (00 prefix stripped)
  printf of links (digits-only, no +, no spaces):
    home    -> https://wa.me/<digits>?text=Hello%2C%20I%20would%20like%20to%20enquire%20about%20your%20salon%20services.
    service -> https://wa.me/<digits>?text=Hello%2C%20I%20would%20like%20to%20know%20more%20about%20Dimensional%20colour.
    studio  -> https://wa.me/<digits>?text=Hello%2C%20I%20would%20like%20to%20ask%20about%20visiting%20the%20studio.
    lookbook-> https://wa.me/<digits>?text=Hello%2C%20I%20would%20like%20to%20discuss%20a%20look%20I%20have%20in%20mind.
    contact -> https://wa.me/<digits>?text=Hello%2C%20I%20would%20like%20to%20contact%20the%20studio.
    composer(svc+note) -> .../?text=Hello%2C%20I%20would%20like%20to%20enquire%20about%20Signature%20cut.%20Saturday%20afternoon
  invalid "12345"        -> null
  leading-zero "0123456789" -> null
  unconfigured (null)    -> null
  ```
- **Format rules confirmed:** digits-only international, 8–15 digits, no leading
  `+`, no spaces/separators, leading `0` rejected, leading `00` stripped, message
  URL-encoded with `encodeURIComponent`. Link opens in a new tab with
  `rel="noopener noreferrer"`.
- **Scope respected:** no WhatsApp Business API, no webhook, no messaging
  provider, no automated sending, no test message sent to the client. The
  customer reviews and sends the prefilled message from their own WhatsApp
  (`WHATSAPP_READY_NOTE` states this; `/privacy` confirms nothing is stored).
- **To activate:** set the verified number (§12, item 1). The unconfigured state
  is removed **only** when a valid, owner-approved number is present.

---

## 3. Supabase integration and migration results

- **Project status: NOT CONFIGURED.** `NEXT_PUBLIC_SUPABASE_URL` and
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are absent, so the app serves the
  verified in-repo fallback (`/api/health` → `content=local`). No new project was
  created; the client's existing project is the only target.
- **Architecture reviewed:** `src/lib/supabase/server.ts` builds a read-only
  client with the **publishable/anon key only** and `persistSession: false`; there
  is **no** `@supabase/ssr`, **no** authentication system and **no** service-role
  key anywhere (confirmed: a source scan for `service_role` / `SUPABASE_SERVICE` /
  `secret_key` / JWT-prefix tokens finds nothing in `src/`). Secret keys are never
  placed in `NEXT_PUBLIC_*` variables.
- **Migration review — [`supabase/migrations/0001_site_content.sql`](file:///c:/sallon/supabase/migrations/0001_site_content.sql):**

  | Review point | Result |
  |---|---|
  | Deletes/overwrites existing production data | **No.** Uses `create table if not exists`; no `DROP TABLE`, no `DELETE`, no `TRUNCATE`. |
  | `DROP` statements | Only `drop policy if exists` (immediately re-created) — non-destructive. |
  | Schema matches the client project | Six public tables, additive, idempotent. |
  | RLS enabled | **Yes, on all six tables.** |
  | Policies reviewed | Select-only, `to anon, authenticated using (published = true)`; testimonials add `publication_permission <> 'pending'`. |
  | Grants reviewed | `grant select` only, to `anon`/`authenticated`. **No INSERT/UPDATE/DELETE grant.** |
  | Public write access | **Denied** (no write policy + no write grant). |
  | Anonymous uploads | **Denied** (no storage INSERT policy; storage block is commented guidance for a public-read-only bucket). |
  | Safe to apply to the existing project | **Yes** — additive and idempotent. |
- **Migration status: NOT APPLIED.** No production database was touched, because
  the owner has **not** authorized the change. The migration was **not** applied
  merely because the file exists.
- **Tooling note:** the Supabase CLI is **not installed** (neither globally nor in
  `node_modules/.bin`), so the owner's two supported paths are the **Supabase
  Dashboard → SQL Editor** (recommended) or installing the CLI and running
  `supabase db push` against the authorized project. Command help must be
  inspected for the installed CLI version before running unfamiliar commands.
- **Live verification (connectivity, tables, published-only reads, anon-write
  denial, outage behaviour against the real project): NOT RUN — BLOCKED** by the
  absence of credentials/authorization. This is a *blocked* check, not a pass and
  not a failure.
- **Failure-state behaviour verified by tests instead** (`tests/integration/site-content.test.ts`):
  with no configuration the app reports Supabase unconfigured, serves the local
  fallback for every section, and resolves settings from the verified premises
  config with a `null` WhatsApp number. Source review confirms every Supabase read
  is wrapped so a missing/empty/unreachable/erroring project falls back
  per-section and never breaks a page, and no connection details are logged.

---

## 4. Owner-approved content verification

- **Verified, safe to publish:** public name **Velvet Salon and Spa**; the Seawoods
  West address in [`src/config/business.ts`](file:///c:/sallon/src/config/business.ts)
  (Maps link is described as an address *search*, not a verified place pin);
  six descriptive service names (no prices/timings).
- **Honestly withheld (not fabricated, still visible as honest states):** opening
  hours, telephone, email, social links (not shown); prices/timings (deliberately
  not displayed — "Timing and price confirmed with the salon"); staff identities
  (role labels only, "Profile in progress", marked illustrative); testimonials
  (none shown); journal articles (three draft previews, `noindex`,
  "Publication date pending"); facilities/accessibility ("will be added after
  they are confirmed").
- **Media provenance preserved:** all **22** public placements remain **original,
  project-owned SVG artwork** (`public/media/original/`); the media audit is
  **READY** (22/22 approved-owned, 0 placeholders). Nothing was promoted to a real
  photograph, and no artwork is described as real photography, staff, premises or
  a client result. Real photographs require owner rights/consent evidence before
  any status change.
- **No placeholder presented as fact; no misleading business claim.** Items still
  needing owner confirmation are listed in §12 and in
  `production/PHASE27_OWNER_INPUT_CHECKLIST.md`.

---

## 5. Domain and hosting configuration

- **No hosting provider is declared.** There is no `vercel.json`, `netlify.toml`,
  `render.yaml`, `fly.toml` or `Procfile`. The repository ships a provider-neutral
  **`Dockerfile`** (builder → `next start` runner, unprivileged user, container
  health probe) and a `docker-compose.staging.yml`; the only workflow
  (`.github/workflows/seo-check.yml`) does **not** deploy.
- **Production branch / build command / output:** branch `main`; `npm run build`
  → `next start`. `output: "standalone"` is intentionally **not** enabled
  (`next.config.ts` is owner-owned).
- **`NEXT_PUBLIC_SITE_URL`: NOT CONFIGURED.** No production URL exists, so it
  could not be set. It must be set **at build time** (per `Dockerfile` ARG/ENV) or
  canonical/OG/sitemap URLs stay omitted.
- **No localhost or preview URL is presented as canonical.** A source scan for
  `localhost` / `127.0.0.1` in `src/` returns **no matches**; `getSiteOrigin()`
  returns `undefined` when unset and the metadata builder then emits **no**
  `metadataBase`, canonical, OG URL or sitemap entry — an honest omission rather
  than a wrong host. (The only `127.0.0.1` is the Docker **health probe** inside
  the container, which is correct.)
- **No domain purchased, no DNS change, no paid service enabled.** HTTPS is
  expected to be provided by the chosen host; HSTS is already sent (bare).

---

## 6. Security review

| Check | Result |
|---|---|
| Security headers | **PASS — 12/12 routes** (incl. a 404, a retired `/api/appointments` 404, and a hashed `/_next/static` asset). `X-Powered-By` removed. |
| Content-Security-Policy | **Report-Only (not enforced)** — unchanged. |
| CSP enforcement possible now? | **No.** `script-src`/`style-src` carry `'unsafe-inline'` for the App Router's inline bootstrap/critical styles (no per-request nonce); a nonce would force **dynamic rendering**, regressing the static build/CDN caching. The three.js/WebGL hero and its resources were reviewed and continue to work; enforcement was **not** enabled blindly. Limitation recorded. |
| HSTS | **Bare** (`max-age=63072000`). `includeSubDomains`/`preload` **NOT** added — domain/subdomain coverage is unverified. |
| Exposed secrets | **None.** Only `.env.example` exists; no `.env`; no secret in `src/`; the Supabase client is server-only; no secret or service-role key in any `NEXT_PUBLIC_*`. |
| Public write access | **None.** Only `GET` handlers exist; the Supabase model grants no writes to anon (see §3). |
| Unnecessary API endpoints | **None.** The only route handlers are `GET /api/health` and `GET /og-image.png`. |
| Retired booking-era API dependency | **None.** `/api/appointments` and `/api/admin/appointments` return **404** (verified live); `/booking` permanently redirects to `/contact`. |
| Unsafe external links | **None.** All five `target="_blank"` links (WhatsApp ×3, Google Maps ×2, developer credit) carry `rel="noopener noreferrer"` or `rel="noreferrer"`. |
| Weakened security policy | **None.** No axe rule disabled, no CSP directive widened, no test relaxed. |
| Dependency vulnerabilities | **`npm audit` → 0** (total/high/critical all 0). |

No unresolved **critical** security issue. The two documented conditionals are the
**Report-Only CSP** and the **bare HSTS**, both deliberate and evidence-based.

---

## 7. Accessibility findings

- **Automated axe — WCAG 2.2 AA: 16/16 PASS** across every public route and the
  three journal articles. The suite also covers **keyboard operability and focus
  visibility** ("primary navigation and links are reachable by Tab", "contact page
  exposes labelled enquiry controls"), **`prefers-reduced-motion`** (no layout
  breakage) and **document structure** (exactly one `<main>` landmark and one
  `<h1>` per route).
- **Source review of the keyboard/a11y contract** (aligned with the required
  focus areas): a skip link to `#main` on every `<main>`; labelled mobile menu
  button (`aria-expanded`/`aria-controls`); descriptive `aria-label`s on enquiry
  actions that contain their visible text (WCAG 2.5.3); the gallery lightbox is a
  `role="dialog" aria-modal` with Escape/Arrow handling, a focus trap and touch
  swipe; `.sr-only` utility present; `.is-dark` contrast tokens meet AA.
- **Manual screen-reader acceptance: NOT RUN.** No NVDA/VoiceOver pass was
  performed, so none is claimed. This remains an owner/QA action
  (`production/MASTER_SCREEN_READER_CHECKLIST.md`).
- **Real-user Core Web Vitals: NOT MEASURED.** The opt-in adapter
  (`src/components/WebVitals.tsx`) is inert unless `NEXT_PUBLIC_WEB_VITALS_ENDPOINT`
  is set; no endpoint exists and none was invented. Field LCP/INP/CLS stay
  unmeasured — lab/local numbers are never substituted for field data.

---

## 8. Responsive verification

- **Nine standard widths** — 320 · 360 · 390 · 430 · 768 · 1024 · 1280 · 1440 ·
  1920 — verified **PASS** by the gate's responsive suite (9/9).
- The full Playwright run additionally exercises the responsive matrix over the
  real public routes (10 routes × 9 widths) asserting HTTP 200, **no horizontal
  overflow** (≤1px), **no broken images**, no significant console errors, no page
  exceptions and no hydration errors — **all passed**.
- Homepage JavaScript transfer: **426.7 KiB** of the **720 KiB** budget.
- **Screenshot inspection: NOT PERFORMED.** No screenshots were captured or
  reviewed in this phase, so no visual/aesthetic sign-off is claimed; the
  verification above is programmatic (overflow/broken-image/exception assertions).

---

## 9. SEO and metadata verification

- **Production origin: NOT CONFIGURED.** `NEXT_PUBLIC_SITE_URL` is unset, so
  absolute canonicals, Open Graph URLs, business/WebSite JSON-LD `url`/`@id` and
  sitemap entries are intentionally **omitted** (no origin invented). `sitemap.ts`
  yields no entries and `robots.ts` emits no absolute sitemap line while unset.
- **SEO audit (strict): PASS** — 12 records (9 configured public routes + 3 linked
  journal articles), **0 errors, 0 warnings, 0 recommendations**, **1 configuration
  notice** (the missing `NEXT_PUBLIC_SITE_URL`). No technical SEO defect.
- **No localhost/preview URL in production metadata** (see §5). Structured data
  (`BeautySalon`) is tied to `src/config/business.ts` and contains no invented
  facts, prices, ratings, hours, coordinates or social profiles.
- Draft journal articles remain `noindex` until the owner approves them.
- **Search Console impressions, rankings, backlinks and AI-citation outcomes are
  outside this code-only audit and are not claimed.**

---

## 10. Full quality-gate results

All results are from the actual `package.json` scripts. Nothing was weakened.

**Authoritative gate — `npm run quality` (14 categories):**

```
total=14 pass=14 fail=0 blocked=0 notRun=0 infra=0
overall: PASS
QUALITY GATE EXIT CODE: 0
```

| # | Category | Status | Evidence |
|---|---|---|---|
| 1 | ESLint | PASS | clean |
| 2 | TypeScript (`tsc --noEmit`) | PASS | clean |
| 3 | Vitest unit | PASS | 4 files |
| 4 | Vitest integration | PASS | 1 file |
| 5 | API contract (live HTTP) | PASS | `/api/health` 200 (`content=local`, `whatsapp=unconfigured`, no credential tokens); retired routes 404; unknown API 404 |
| 6 | axe WCAG 2.2 AA (Playwright) | PASS | **16 passed** |
| 7 | `npm audit` | PASS | 0 / 0 / 0 |
| 8 | Security headers | PASS | **12/12 routes** |
| 9 | CSP analysis | PASS | mode = **report-only** |
| 10 | SEO strict | PASS | 12 records, 0 errors, 0 warnings, 1 config notice |
| 11 | Responsive Playwright (9 widths) | PASS | **9 passed** |
| 12 | WebGL verification | PASS | **10 passed** |
| 13 | Production build (`next build`) | PASS | succeeds |
| 14 | Production smoke | PASS | route availability + shell + performance blocks passed |

**Additional runs (this phase):**

| Command | Result | Evidence |
|---|---|---|
| `npm run test:e2e` (full Playwright) | **127 passed** | accessibility (16, incl. keyboard/focus/reduced-motion/structure) · responsive-routes · smoke · webgl |
| `npm run search:cluster:strict` | PASS, exit 0 | **31/31** components · FAIL **0** (PASS 1, PARTIAL 20, OWNER ACTION 6, NOT MEASURED 4) |
| `npm run audit:media` | READY, exit 0 | 22 inspected, 22 approved-owned, 0 placeholders, 0 broken files (7 non-blocking "repeated source" warnings) |

**PASS:** all of the above. **FAIL:** none.
**BLOCKED / NOT RUN (honest):**
- Supabase live connectivity / table / anon-write / outage verification — **BLOCKED** (no credentials/authorization).
- WhatsApp activation with the **real** number — **BLOCKED** (no number supplied).
- Migration application to the client project — **NOT RUN** (not authorized).
- Manual screen-reader acceptance — **NOT RUN**.
- Real-user Core Web Vitals — **NOT MEASURED**.
- Screenshot review — **NOT PERFORMED**.

> **Sandbox-wrapper note (reported separately from the application result).** The
> enclosing sandboxed shell reported `command_exit_code: 1` with a `TRAE Sandbox
> Error: hit restricted` for font/AppData paths **outside the repository**
> (`C:\WINDOWS\FONTS\*`, `C:\Users\Admin\AppData\*`) and a `[DEP0190]` Node
> deprecation warning. This is a wrapper/environment restriction. The gate's own
> authoritative line reads **`QUALITY GATE EXIT CODE: 0`**, and Playwright
> reported **`127 passed`**. The wrapper result is **not** an application failure
> and is **not** an application pass.

---

## 11. Deployment status and URL

- **Not deployed.** No deployment was authorized or attempted; there is no
  production URL.
- **§11 conditions for deployment — status:**
  1. Explicit deployment authorization — **NOT PROVIDED**.
  2. Production URL + hosting target verified — **MISSING**.
  3. Production env vars configured securely — **MISSING**.
  4. WhatsApp integration configured + verified — **MISSING** (no number).
  5. Supabase migration authorized + applied — **NOT AUTHORIZED**.
  6. Production security review with no unresolved critical issue — **PASS** (only documented conditionals).
  7. Production build passes — **PASS**.
  8. Owner-approved content available — **PARTIAL** (name + address only).
  9. Deployment target + rollback understood — **TARGET NOT CHOSEN**.
- Because conditions 1–5, 8 and 9 are not satisfied, the phase **stopped at
  production-ready preparation**. The specific blockers are listed in §12.

---

## 12. Remaining owner actions

Required before the site can be called production-ready and launched (no
credential is requested in writing here — use a secure host secret store or the
Supabase Dashboard):

1. **Verified WhatsApp number** — full international format, digits only (e.g. `91XXXXXXXXXX`).
2. **Supabase project URL + publishable key** — and authorization to apply the reviewed migration.
3. **Production web address** (`NEXT_PUBLIC_SITE_URL`) — set at build time.
4. **Deployment authorization** + hosting and domain decision (no provider is currently declared or purchased).
5. **Approved photography** with rights/consent evidence (to replace the labelled original artwork) — optional but recommended.
6. **Content confirmations:** opening hours, phone, email, Instagram; service names/descriptions (prices only if to be shown); team names/bios; any testimonials; facilities/accessibility notes.
7. **Journal articles:** approve, edit or withdraw the three drafts.
8. **Decisions:** CSP enforcement (currently Report-Only); manual screen-reader acceptance; real-user Core Web Vitals endpoint (optional).

Item-by-item detail: `production/PHASE27_OWNER_INPUT_CHECKLIST.md`.

---

## 13. Rollback information

**Not applicable — no deployment occurred.** No production environment, release
or migration was changed, so there is nothing to roll back. When a deployment is
eventually authorized, the rollback approach (previous container image tag plus
the additive, idempotent migration, which needs no down-migration) must be
recorded against that deployment identifier.

---

## 14. Git safety confirmation

- Branch **`main`**, HEAD **`763b6de61fb740d337e4a70a5ea03fc57c44dc83`** — identical
  before and after this phase (`main...origin/main [behind 12]`).
- **0 staged files.** Nothing was **staged, committed, pushed, merged, rebased,
  reset, cleaned or stashed**, and no `git config` change was made.
- All pre-existing uncommitted work is preserved on the working tree; the only new
  files are this phase's reports under `production/`.
- No historical report was modified or deleted; no content invented; no secret
  printed, requested, logged or committed; no blocked/unmeasured check reported as
  passed.

---

**Bottom line.** The website is complete, honest and fully verified (gate 14/14
exit 0; Playwright 127/127; search-cluster 31/31; media READY; 0 vulnerabilities),
and is **ready for client review now**. It is **not** production-ready, and was
**not** deployed, because the WhatsApp number, Supabase credentials plus migration
authorization, the production URL and deployment authorization are still
outstanding. Supplying the four critical inputs (§12, items 1–4) unblocks launch.
