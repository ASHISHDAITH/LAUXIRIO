# SEO audit report

Generated: 2026-11-28T21:12:02.426Z
Routes checked: 14 (10 configured public routes, 3 linked journal articles, and the private admin route)
Production origin: Not supplied; local test origin used: http://127.0.0.1:3100
Audit server: http://127.0.0.1:3100

## Errors

- None.

## Warnings

- None.

## Recommendations

- No title/description length recommendations.

## Configuration notices

- The configured origin is a loopback test origin; absolute URLs and sitemap output do not establish the production domain.

## Coverage and limits

- Server-rendered page metadata, canonical policy, Open Graph/Twitter tags, H1 counts, image alt attributes, local image paths, internal links, JSON-LD, sitemap and robots output were checked.
- The pinned discoverability `audit-meta.mjs` and `extract-jsonld.mjs` scripts were run against saved server-rendered HTML. They make no external requests in this local audit.
- Redirect host tracing was not run because no verified production host is configured; do not infer or add a host redirect.
- Search Console impressions, rankings, Core Web Vitals field data, backlinks and AI citation outcomes are outside this code-only audit.

Result: No technical errors; 0 warnings; 0 recommendations; 1 configuration notice.
