# Phase 35 — Journal reading experience

**Date:** 16 December 2026  
**Base:** main at a9fab362e2a4e8c146b5408d2c78438a55b833ab  
**Branch:** feat/phase35-journal-reading-experience  
**Scope:** Public Journal index and article presentation only.

## Journal index
- Added page-specific hero context and a route to the journal notes and Services.
- Added a compact editorial introduction and clarified that all three notes are draft previews awaiting owner approval.
- Kept original project artwork clearly identified as artwork, not client photography or service results.
- Added a single service-conversation CTA to Contact.

## Article reading view
- Added a short section navigation derived from each article's existing headings.
- Added stable in-page anchors, visible draft status, reading time and a more readable content column.
- Preserved the existing owner-review and general-information disclaimers, and clarified them near the article heading.
- Related notes and return-to-Journal navigation remain available.

## Preserved boundaries
- No journal content, publication state, dates, author names, expert credentials, medical claims or salon facts were added.
- No SEO, AEO, GEO, structured data, sitemap, robots, backend, Supabase, API, database, auth, payments, CRM, appointment, environment or deployment changes.
- No images, fonts, packages or dependencies were added.

## Validation
- Added Playwright tests for the Journal index and all three draft article routes.
- GitHub Actions will run application, bundle and SEO checks after the branch is pushed.
- Local browser screenshots and manual responsive review remain required before merge or deployment.
