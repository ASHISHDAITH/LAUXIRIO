# Phase 39 — production origin and search-audit evidence correction

**Date:** 17 December 2026  
**Live baseline:** daily audit run #1, 16 December 2026  
**Baseline:** 59/100 (fair), 4/4 pages fetched, 0 failed.

## Verified baseline defects

The first daily live audit artifact recorded:

- No absolute canonical URL on the homepage.
- `robots.txt` returned 200 and allowed critical search crawlers, but advertised no sitemap.
- Homepage JSON-LD contained `BeautySalon` and `PostalAddress` only. No linked `WebSite` node was emitted because the production build had no `NEXT_PUBLIC_SITE_URL`.
- `/llms.txt` returned HTTP 404. The curated file already existed in the merged source tree but had not yet been included in a new Cloudflare Worker deployment.
- Schema category scored 45/100, content 36/100 and platform 26/100. The GEO score is a tool-specific readiness assessment, not a ranking or citation metric.

## Source corrections

1. **Production origin fallback:** `getSiteOrigin()` now falls back to the owner-confirmed Worker origin. A validated build-time `NEXT_PUBLIC_SITE_URL` can override it for a verified custom domain or preview host.
2. **Canonical and sitemap consistency:** metadata, Open Graph/Twitter URLs, `robots.txt`, sitemap URLs and JSON-LD all use the same origin helper.
3. **Entity graph:** the business remains one entity identified as both `Organization` and `BeautySalon`; the linked `WebSite` node identifies its publisher. No unverified logo, sameAs URLs, contact information, opening hours, service prices, reviews or coordinates were added.
4. **Readable daily evidence:** the Markdown report now includes the independent `llms-txt.json` HTTP result and `schema-validation.json` verdict/types alongside the GEO score and crawler policy. Raw envelopes remain in the artifact.
5. **Tests:** unit tests cover the production origin fallback, custom-origin override, linked schema graph, llms/schema reporting and missing evidence.

## Deployment boundary

This change updates GitHub source only. It does not deploy the Worker. The fixes become production behavior only after Cloudflare builds and publishes the updated `main` revision. A follow-up live audit must confirm:

- `/` has an absolute canonical and matching Open Graph URL.
- `/robots.txt` advertises `https://velvet-salon-spa.noa660219.workers.dev/sitemap.xml`.
- `/sitemap.xml` returns absolute URLs for indexable public routes and excludes draft journal pages.
- Homepage JSON-LD contains Organization, BeautySalon, PostalAddress and WebSite nodes linked through stable `@id` references.
- `/llms.txt` returns HTTP 200 and its facts match the approved source.

No post-deployment success claim is valid until the new live audit has completed.
