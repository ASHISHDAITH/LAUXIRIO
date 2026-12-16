# Phase 33 — Frontend review

**Branch:** `feat/frontend-experience-refinement`  
**Date:** 16 December 2026  
**Scope:** Public frontend only. Backend, SEO, AEO, GEO, and Cloudflare configuration were not edited.

## What changed

The homepage portrait was covered by several stacked dark gradients, so the first screen read as a near-black panel. Those scrims now stop at the copy column. The photograph sits on the right, the headline stays on obsidian, and the primary action is a light button that falls back to `/contact` when WhatsApp is not configured.

The same contact fallback is used in the header, footer, mobile bar, service rows, lookbook, artists, and studio actions. No phone number, email, hours, or booking confirmation was added.

Inner heroes are shorter so the page title sits in the first screen. Gallery pages use a three-column editorial stack on wide screens. Navigation marks the current page. Footer navigation lists the main routes. Image `quality` values match the configured Next.js set so the dev overlay does not warn on the homepage or inner heroes.

## Changed files

- `src/app/globals.css` — hero exposure, inner-hero height, gallery columns, nav and footer states
- `src/app/page.tsx` — contact fallbacks, enquiry anchor, configured image quality
- `src/app/[slug]/page.tsx` — contact fallbacks on artist and studio actions
- `src/components/WhatsAppInquiry.tsx` — optional internal fallback link
- `src/components/SiteChrome.tsx` — current-page state, footer navigation, contact fallback
- `src/components/MobileInquiryBar.tsx` — contact link when WhatsApp is absent
- `src/components/InteractiveSections.tsx` — service and lookbook contact fallbacks
- `src/components/InnerHero.tsx` — image quality aligned to the configured set
- `tests/e2e/smoke.spec.ts` — hero selector matches the current homepage
- `docs/PHASE33_FRONTEND_DIRECTION.md`
- `docs/PHASE33_FRONTEND_REVIEW.md`

## Visual check

Reviewed in the local dev server:

- Homepage hero at a wide desktop viewport: portrait visible, headline readable, contact and menu actions present, stock disclosure still visible.
- Services route: current nav state, filters, and consultation copy load. The hero title sits lower on very tall viewports; height is capped with `78svh`.

Viewports called for in the brief (1440, 1280, 1024, 768, 430, 390, 375, 320) were not each captured as stored screenshots in this pass. Desktop hero and the services route were inspected in the browser. Mobile rules for the hero, service grid, gallery columns, and footer are in the Phase 33 CSS layer.

## Checks

| Check | Result |
|---|---|
| `npm run lint` | Passed with 8 existing image warnings, 0 errors |
| `npm run typecheck` | Passed |
| `npm run test` | 5 files, 28 tests passed |
| `npm run build` | Passed after a clean production build |
| Accessibility Playwright | 16 passed, including every public route and reduced motion |
| Responsive Playwright | 9 widths passed, from 1920px through 320px, during the quality run |
| `npm run seo:check` | Passed inside the quality gate: no technical errors |
| Header verification inside the quality gate | 12/12 routes passed |
| WebGL lifecycle Playwright | Several readiness tests timed out while the machine was also building and serving the site. The sculpture component was not changed. |

`npm run audit:media` and `npm run search:cluster:strict` are separate from the quality gate and were not re-run after the accessibility fix. SEO, sitemap, robots, and structured-data files were not edited.

Protected SEO and backend files were not part of the diff.

## Left unchanged on purpose

- No new photography was licensed or added. Existing Pexels and original artwork remain disclosed as illustrative.
- Artist names, biographies, prices, durations, hours, phone, email, and WhatsApp number stay unpublished.
- The procedural hair sculpture geometry was not changed.
- Journal entries remain draft previews.
- Live benchmark websites were not re-fetched. Direction used the in-repo research and the existing design system.

## Remaining dependencies

- A verified WhatsApp number before enquiry buttons can open a chat.
- Owner-confirmed artist profiles, opening hours, and real salon photography before those sections can leave their honest placeholder states.
