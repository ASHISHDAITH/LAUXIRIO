# Phase 40 — AEO/GEO/SEO final polish

> **Historical brief notice (17 December 2026):** This document records an earlier planning brief that described Velvet Salon and Spa as unisex. The owner has since clarified that the business is a ladies’ / women-focused hair and beauty salon, not a unisex salon. Current requirements are in `docs/BRAND_ENTITY_FACTS.md`, `src/config/business.ts` and `PROJECT_MEMORY.md`.


**Date:** 17 December 2026  
**Repository base:** `3d6f349a4ac450724905678cca99837fb3e1ae3a`  
**Production origin:** `https://velvet-salon-spa.noa660219.workers.dev`

## Decisions

### 1. Index what is ready

Only Home, About, Services and Contact remain indexable. Gallery imagery is illustrative, Artist cards do not identify verified staff, Experience facilities/accessibility details are unconfirmed, Journal articles are drafts, and Privacy is a supporting/legal page. Those routes remain usable through site navigation but are `noindex,follow` and excluded from the XML sitemap until the underlying content is ready.

### 2. Improve local service intent

Services metadata now identifies the unisex salon service menu in Seawoods, Navi Mumbai. The page includes a concise consultation guide that tells visitors what to share (desired result, reference, current routine) and what must be confirmed directly (service scope, inclusions, timing, availability and any applicable price). No prices, duration values or booking slots are invented.

### 3. Make answers extractable without duplicating content

`src/config/homepage-faq.ts` is the shared source for the five visible homepage questions and answers. The homepage renders those details and a matching FAQPage JSON-LD block. This is descriptive structured data that mirrors visible content; it is not intended to promise Google FAQ rich results.

### 4. Strengthen entity relationships

The business remains one entity with the types `Organization`, `LocalBusiness` and the specific `BeautySalon` subtype. A `WebSite` node points its publisher to the same stable business `@id`. The code intentionally leaves out logo, `sameAs`, telephone, opening hours, coordinates, prices, reviews and ratings until those facts are verified.

### 5. Keep llms.txt factual

`public/llms.txt` prioritizes the four indexable pages and labels the illustrative/draft supporting sections as excluded from the index. It remains an optional context file, not a Google ranking signal or a guarantee of citation.

## Regression gates

- Unit tests lock indexability boundaries, absolute metadata, entity types and homepage FAQ parity.
- `scripts/seo-audit.mjs` checks the business type array, stable entity id, WebSite publisher reference and complete FAQ schema.
- Existing local SEO and Modern Search Cluster checks remain in place.
- The daily live audit remains read-only and reports crawl/indexability signals. It does not claim to measure actual AI citations, search positions or traffic.

## Owner-side inputs still outstanding

- Verified Google Business Profile URL/Place ID and exact location pin.
- Official social profiles and logo asset suitable for structured data.
- Public phone, email, opening hours, verified service prices/durations.
- Approved staff identities/biographies and real salon/client photography with documented rights.
- Google Search Console and Bing Webmaster Tools property verification.

Do not fill these gaps with generated claims or scraped profile guesses.
