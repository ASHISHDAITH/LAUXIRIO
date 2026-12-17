# Phase 38 — service discovery polish and legacy component retirement

**Date:** 16 December 2026  
**Base:** `e31e0568e50b7d206d4437e069bd1183f20bf224`  
**Scope:** Live service menu accessibility, focused component tests, obsolete frontend component removal and current guidance alignment.

## Active implementation verified

The live Services page imports `ServiceExplorer` from `src/components/InteractiveSections.tsx` in `src/app/[slug]/page.tsx`. Changes were made there, not in the unused duplicate `ServiceExplorerClient.tsx`.

## Service discovery improvements

- Filter buttons expose accessible names containing category and service counts.
- The concise result count is a single atomic `role="status"` announcement.
- The service card list is not itself a live region, avoiding large repeated announcements on each filter update.
- A visible, keyboard-operable **Show all services** action appears while a category filter is active.
- Each category button keeps its `aria-controls` relationship with the results list on the Services page.
- The existing WhatsApp click-to-chat action and honest `/contact` fallback are unchanged.

## Legacy components removed

Repository search showed no active imports or references to these components in application code:

- `src/components/SiteHeader.tsx` — duplicate header containing obsolete booking links; active header is `SiteChrome.tsx`.
- `src/components/BeautyScene.tsx` — unused legacy scene; active hero sculpture is `SalonHeroScene.tsx`.
- `src/components/ServiceExplorer.tsx`, `ServiceExplorerClient.tsx`, `ServiceExplorerLoading.tsx` — duplicate/unreferenced service menu; active service and gallery explorers are exported by `InteractiveSections.tsx`.

The associated `.scene-fallback` styles were removed. The active `.salon-scene-fallback` styles and WebGL tests were retained.

## Repository guidance cleanup

- Added `*.key`, `*.secret` and `*.bak` to `.gitignore`; existing `*.pem` and Wrangler `.dev.vars*` rules remain. No Vercel files or ignore rules were reintroduced.
- Updated current agent guidance, AEO foundation, design system and Modern Search Cluster SXO instructions to describe the WhatsApp-only enquiry model rather than a retired booking system.
- Updated the motion system to name the current `.nav-inquiry` class.
- Historical Phase 25–27 reports remain unchanged for traceability.

## Validation added

`tests/unit/service-explorer.test.tsx` covers filter labels/counts, the live result announcement, reset behavior, exclusion of the full list from live announcements, and `/contact` fallbacks. GitHub Actions will run the application and SEO workflows on this PR. Visual browser QA and Cloudflare production validation are not claimed here.

## Protected scope

No backend, Supabase schema/policies, database, API, authentication, payments, CRM, business facts, media rights, package dependencies, Cloudflare configuration, secrets or production deployment changed.


## Navigation refinement follow-up (Phase 39)

The shared `SiteChrome` component also received two focused navigation improvements in the Phase 38 service-discovery merge: nested article routes now keep their parent navigation item marked with `aria-current="page"`, and the mobile menu locks background document scrolling while open. Escape closes the menu, restores focus to the menu button and releases the previous body overflow style. The follow-up regression tests live in `tests/unit/site-chrome.test.tsx`.
