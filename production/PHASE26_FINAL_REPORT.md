# Phase 26 — Final report

Velvet Salon and Spa · Phase 26 · Premium website implementation, Supabase
content integration & WhatsApp enquiry experience.

---

## A. Implementation completed

Phase 26 inspected the real source and closed the concrete defects that remained
after Phase 25, without re-architecting a coherent site or inventing content:

1. **Retired the last booking-era naming.** `SiteChrome.tsx` used
   `nav-book` / `mobile-nav-book` on WhatsApp actions that no longer book
   anything. Renamed to `nav-inquiry` / `mobile-nav-inquiry` in the component and
   in all five matching `globals.css` rules. Presentational only — behaviour
   unchanged.
2. **Gave `/experience` an enquiry path.** The studio page was the only content
   page with no way to reach the salon; it now carries the same primary
   "Enquire on WhatsApp" action as `/contact`, with a contextual prefilled
   message and a link back to the service menu.
3. **Corrected stale documentation.** `brain.md` and
   `.github/copilot-instructions.md` still described the dark/inversion layer
   with the word "booking"; corrected, and a Phase 26 record + report index added.
4. **Verified the whole system** end to end (see D) and produced the 11 Phase 26
   reports.

No new dependency, no new route, no new Supabase table, no fabricated business
fact.

## B. Supabase status

- **Model:** client-owned project, browser-safe **publishable/anon key only**,
  RLS on every exposed table, SELECT-only policy `using (published = true)`,
  grants separate from RLS, **no write grant/policy for anon or authenticated**,
  no `@supabase/ssr`, no service-role key, no admin panel.
- **Migration:** `supabase/migrations/0001_site_content.sql` is authored,
  idempotent and review-ready. It is **NOT applied from this repository** and no
  production database was changed.
- **Runtime state:** the project URL/key are **not configured**, so
  `src/lib/site-content.ts` resolves from the verified **local fallback** and
  `/api/health` reports `content=local`.
- **No credential was printed, requested, logged or committed** — this report
  contains no key, token, URL fragment or secret of any kind.

Status: **OWNER REQUIRED.**

## C. Design review

The Phase 19/25 art direction is retained: dark editorial luxury, a role-based
semantic token layer over the raw palette, Cormorant Garamond + DM Sans, an
`is-dark` inversion layer for the dark bands, restrained motion tokens, and one
campaign image grade. Phase 26 made no aesthetic change to that system; it fixed
naming and closed a journey gap. All 22 public media placements are original,
project-owned artwork (`npm run audit:media` = **READY**). The uploaded jewellery
reference (another project) was not imported.

## D. Verification

**Gate:** `npm run quality` (14 categories) — after the Phase 26 edits:

```
total=14 pass=14 fail=0 blocked=0 notRun=0 infra=0
overall: PASS
QUALITY GATE EXIT CODE: 0
```

| # | Command | Status | Evidence |
|---|---|---|---|
| 1 | `npm run lint` | PASS (0) | clean |
| 2 | `npm run typecheck` | PASS (0) | clean |
| 3 | `npx vitest run tests/unit` | PASS (0) | 4 files, **25 tests passed** |
| 4 | `npx vitest run tests/integration` | PASS (0) | 1 file, **3 tests passed** |
| 5 | live API contract | PASS (0) | `/api/health` 200 (`content=local`, `whatsapp=unconfigured`, no URL/host/credential tokens); `/api/appointments` 404; `/api/admin/appointments` 404; unknown 404 |
| 6 | axe WCAG 2.2 AA Playwright | PASS (0) | **16 tests passed** |
| 7 | `npm audit --json` | PASS (0) | total=0, high=0, critical=0 |
| 8 | security headers | PASS (0) | **12/12 routes** |
| 9 | CSP analysis | PASS (0) | mode = **report-only** |
| 10 | SEO strict | PASS (0) | 12 records, 0 errors, 0 warnings, 1 config notice |
| 11 | responsive Playwright (9 widths) | PASS (0) | **9 tests passed** (320/360/390/430/768/1024/1280/1440/1920) |
| 12 | WebGL verification | PASS (0) | **10 tests passed** |
| 13 | `npm run build` | PASS (0) | build succeeds; no `/admin`, `/api/appointments`, `/api/admin/appointments` |
| 14 | production server smoke | PASS (0) | routes 7 + shell 2 + perf 2 passed |

**Auxiliary:** `npm run search:cluster:strict` → PASS, exit 0, **31/31**
components, **FAIL 0**. `npm run audit:media` → **READY**, 22 inspected,
22 approved-owned, 0 placeholders, 0 broken/empty files, 0 structural errors.
Homepage JS transfer **426.7 KiB** of the **720 KiB** budget.

**Failed:** none. **Blocked:** none in the automated suite. **Infrastructure
failures:** none (`infra=0`).

> Note: the sandboxed shell that wraps the gate returns a wrapper exit code of 1
> and prints a `TRAE Sandbox Error` for `C:\WINDOWS\FONTS\*` / `C:\Users\Admin\AppData\*`
> access — a sandbox filesystem restriction **outside** the repository, plus a
> Node `[DEP0190]` deprecation warning. The gate's own authoritative line reads
> `QUALITY GATE EXIT CODE: 0`. This is the same wrapper behaviour recorded for
> the pre-Phase-26 baseline.

**Manual / not done:** manual screen-reader acceptance — **NOT RUN** (automated
axe is not a screen-reader pass). Real-user Core Web Vitals — **NOT MEASURED**
(no RUM endpoint). Both remain open as owner items.

## E. Files changed (this phase, all unstaged)

**Application / config:**
- `src/components/SiteChrome.tsx` — class renames (presentational).
- `src/app/globals.css` — 5 matching selector renames.
- `src/app/[slug]/page.tsx` — WhatsApp enquiry action added to `/experience`.
- `brain.md` — corrected the `is-dark` description; added the Phase 26 record +
  report index.
- `.github/copilot-instructions.md` — corrected the stale "booking" bullet; added
  the Phase 26 section.

**Reports created (`production/`):**
- `PHASE26_CURRENT_STATE_AUDIT.md`
- `PHASE26_PREMIUM_DESIGN_DIRECTION.md`
- `PHASE26_COMPONENT_AND_LAYOUT_IMPLEMENTATION.md`
- `PHASE26_SUPABASE_CONTENT_INTEGRATION.md`
- `PHASE26_SUPABASE_SECURITY_AND_RLS.md`
- `PHASE26_WHATSAPP_ENQUIRY_IMPLEMENTATION.md`
- `PHASE26_CUSTOMER_JOURNEY_REVIEW.md`
- `PHASE26_RESPONSIVE_AND_ACCESSIBILITY_REPORT.md`
- `PHASE26_PERFORMANCE_AND_SEO_REPORT.md`
- `PHASE26_TEST_MANIFEST.json`
- `PHASE26_FINAL_REPORT.md`

**Gate artefacts (refreshed, git/CI output not source):**
`production/MASTER_TEST_MANIFEST.json` (regenerated by the gate run);
`temp/phase26-quality-final.log` (intermediate log, outside the deliverable root).

## F. Remaining owner dependencies

| Item | Status | What the owner must supply / do |
|---|---|---|
| WhatsApp number | OWNER REQUIRED | Provide the verified international number (publishable `site_settings.whatsapp_number`, or server-only `WHATSAPP_NUMBER`). Until then CTAs show the honest unconfigured state. |
| Supabase project | OWNER REQUIRED | Supply `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, apply the migration, enable RLS, run Security Advisors, verify Data API grants. |
| Site URL | OWNER REQUIRED | Set `NEXT_PUBLIC_SITE_URL` at build time for absolute canonicals/OG/sitemap. |
| Verified photography | OWNER REQUIRED | Interior + team photography (and `SALON_*` facts) so illustrative artwork can be replaced. |
| CSP enforcement | OWNER REQUIRED | Decide a nonce/dynamic-rendering approach; CSP stays Report-Only until then. |
| Manual screen-reader acceptance | OWNER REQUIRED | Run `production/MASTER_SCREEN_READER_CHECKLIST.md`. |
| Real-user Core Web Vitals | NOT MEASURED | Point `NEXT_PUBLIC_WEB_VITALS_ENDPOINT` at a collector to measure field data. |

None of these was concealed with fabricated data.

## G. Git safety

- **Branch / HEAD (original, and final):** `main` @ `763b6de` — unchanged.
  Remote tracking: `main...origin/main [behind 12]`.
- **Working tree preserved:** the pre-existing uncommitted Phase 25 tree plus the
  Phase 26 edits remain as unstaged working-tree changes. `git status --short`
  lists ~109 entries; **`git diff --cached` is empty — nothing is staged.**
- **Nothing was committed, pushed, merged, rebased, reset, cleaned, stashed or
  deployed.** No `git config` change. No destructive git command was run.
- **No historical report was deleted**; PHASE16–PHASE25 remain intact as the
  audit trail.
- **No secret exposed**; no content invented; no test weakened; no blocked or
  unmeasured check reported as passed.

---

**Bottom line.** The website is a complete, honest, premium presentation whose
every public page leads to a direct WhatsApp enquiry. Engineering is green
(14/14, exit 0). The only thing between a visitor and a sent enquiry is the
owner-supplied verified WhatsApp number — recorded as a blocker, not hidden.
