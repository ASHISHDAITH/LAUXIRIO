# Phase 33.3 — About, Experience and Contact page refinement

**Date:** 16 December 2026  
**Base:** main at a9fab362e2a4e8c146b5408d2c78438a55b833ab  
**Branch:** feat/phase33-3-inner-page-experience  
**Scope:** Public frontend presentation and page content composition only.

## About page
- Added page-specific hero support text and direct links to the service menu and visit guide.
- Added a three-part editorial approach section using the page's existing ideas: listen first, interpret individually and care that can be maintained.
- Retained the existing original artwork disclosure and owner-confirmed location block.

## Experience page
- Added an explicit four-step visit guide: share a brief, discuss options, confirm service details, and review the finish.
- The guide makes clear that scope, timing, availability and price are confirmed directly with the salon before the visit.
- It explicitly describes the current enquiry-led journey; it does not suggest an online booking, live availability or instant confirmation.

## Contact page
- Replaced the repeated generic contact layout with a single two-column enquiry and location composition.
- Reused the existing WhatsApp inquiry composer. No message is sent by the website; the customer reviews and sends it in WhatsApp.
- Displayed only the owner-confirmed Seawoods address and its existing Google Maps address-search link.
- Kept missing telephone, email and public opening hours explicit rather than inventing them.
- Removed duplicated WhatsApp CTAs from the page body.

## Preserved boundaries
- No backend, API, Supabase, database, auth, payment, CRM, appointment, SEO, AEO, GEO, structured-data, sitemap, robots, environment or deployment files changed.
- No new dependencies, photos, fonts or fabricated salon facts were added.
- Existing original artwork remains identified as artwork, not photographs of staff, clients, results or premises.
- Existing WhatsApp number resolution and inquiry-composer behavior remain unchanged.

## Validation
- GitHub Actions will run the repository's configured checks after the branch is pushed.
- Local browser screenshots, Playwright visual inspection and local npm run quality were not run from this GitHub editing environment and remain required before deployment.
