# Phase 33.2 — Services and studio visual refinement

**Branch:** `feat/frontend-experience-refinement`  
**Scope:** Frontend presentation and local media catalog only.  
**Protected:** Backend, SEO, AEO, GEO, structured data, Supabase schema and Cloudflare deployment configuration.

## Services-page composition

- The service hero now uses the existing registered hair portrait rather than an abstract architecture illustration.
- The hero includes concise page-specific context, a direct anchor to the menu and an explicit illustrative-stock disclosure.
- Filters retain their original categories and counts, add a live result count, and expose the result-list relationship.
- Service cards use a featured horizontal composition for the first visible result, followed by a three-column editorial grid that reduces to two columns and then one column.
- Each card keeps the service description, consultation status and working contact fallback together.
- Empty filter results include a keyboard-operable way to restore all services.

## Image selection and provenance

- Published Supabase-managed service imagery keeps precedence.
- Existing Pexels images are reused only for matching signature-cut, colour, care and grooming categories. They retain `licensed-review-pending` and are labelled as illustrative stock.
- Bridal and consultation retain first-party abstract artwork where no suitable registered photograph exists.
- The former Pexels salon interior with visible third-party signage has been removed from current public use.
- A new AI-generated, unbranded studio concept is stored at `public/media/campaign/studio-interior-concept.webp` and remains `unverified-placeholder`. It is not the real Seawoods premises and does not establish any actual facility.

## Business facts preserved

No prices, durations, staff names, biographies, hours, phone numbers, email addresses, availability or booking confirmations were added.

## Validation status

This change was committed through the repository Git API. A local Next.js build, lint, typecheck, unit tests, accessibility browser tests, responsive screenshots, media audit and search-cluster audit have **not** been executed in this environment. GitHub Actions results must be checked after the push, and browser verification remains required before merge or deployment.
