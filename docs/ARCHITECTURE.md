# Architecture

## Runtime shape

- Next.js App Router with Server Components by default.
- The homepage is a Server Component. Filters/lightbox, navigation, preloader, the enquiry composer and the WebGL scene are isolated client components.
- `src/config/media.ts` owns image sources, intrinsic dimensions, alt text and rights status. `src/config/content.ts` owns shared service, artist-role and editorial-preview content. Pages remain Server Components except the interactive filters/lightbox.
- Approved content is read at request time from a **client-owned, public-read-only Supabase** project. `src/lib/supabase/server.ts` builds a read-only client (`persistSession: false`) from the publishable key; `src/lib/site-content.ts` maps rows into the site's service/gallery/artist models with a **per-section fallback** to `src/config/`, so no section renders empty when Supabase is unconfigured or unavailable.
- `src/lib/site-settings.ts` resolves public settings (WhatsApp number, contact details, opening hours, Instagram) with the precedence Supabase `site_settings` → server-only env → verified `src/config/business.ts`, returning `null` for the honest "not configured" state rather than inventing a value.
- `/journal/[slug]` is statically generated from draft content; publication dates stay unset pending owner approval.
- Images are first-party assets under `public/media/original/`; `next.config.ts` allows remote images only from the configured Supabase Storage public-object path — no third-party host is permitted.
- `src/config/business.ts` is the canonical source for the owner-confirmed public name and address. The Google Maps action is a search URL, not a verified place pin.
- `src/config/seo-routes.json` is the shared static public-route inventory; `src/config/seo.ts` defines route metadata and generates article metadata from the article content. `src/lib/seo.ts` builds typed metadata and business schema from the configured origin and verified business data.
- `NEXT_PUBLIC_SITE_URL` controls absolute canonical, Open Graph/Twitter, structured-data and sitemap URLs. If it is absent, URL-dependent metadata is omitted and the sitemap is empty rather than using a guessed domain.
- The root layout emits `BeautySalon` JSON-LD from the verified business configuration and a `WebSite` node only when an origin is configured. No unsupported reviews, prices, hours, coordinates, logo or social accounts are emitted.
- `scripts/seo-audit.mjs` audits a built local server using the pinned upstream metadata and JSON-LD scripts plus project-specific checks for route links, headings, image alts, sitemap, robots and business schema. `.github/workflows/seo-check.yml` runs lint/build and both audit commands on SEO-relevant changes.
- `GET /api/health` is the only route handler: a coarse probe that never leaks connection details and reports `whatsapp=unconfigured` until a verified number is supplied.

## Inquiry and content data flow

```text
Visitor -> WhatsAppInquiry (client) -> https://wa.me/<digits>?text=<encoded message>
         number resolved server-side: Supabase site_settings -> WHATSAPP_NUMBER -> none
         no verified number -> honest "not configured" note (never a guessed link)

Server Component -> getSiteContent() -> Supabase (select-only, RLS) -> typed rows
                 -> per-section fallback to src/config/ when unconfigured or empty
```

## Backend and operations

Supabase is a **client-owned** project. Only the publishable (anon) key is used, and it is safe **only** because every exposed table has Row Level Security enabled with select-only policies (`supabase/migrations/0001_site_content.sql`): `select` is granted to `anon`/`authenticated`, no writes are granted, and public rows must be `published = true` (testimonials additionally require `publication_permission <> 'pending'`). The site performs no anonymous writes and stores no customer data — the inquiry leaves the site entirely through the visitor's own WhatsApp client. Backups, retention, access control, encryption in transit/at rest and data residency remain the client's responsibility and operator tasks.

## Deliberate content boundaries

The business name and Seawoods postal address are owner-confirmed in `src/config/business.ts`. Telephone, email, public hours, schedule, stylist names, service prices and the production URL remain unverified and are not invented; each is shown only when the owner supplies a verified value. Technical SEO checks do not measure rankings, search impressions or AI-citation outcomes.

Current staff portraits, studio photos and lookbook media are original, project-owned placeholder artwork: there is no third-party rights holder and no identifiable person, premises or trademark. Editorial pages do not claim publication dates or expert credentials until supplied and approved.

## Modern Search Cluster

- `src/config/modern-search-cluster.json` is the 31-component registry across SEO, AEO, GEO, AIO and SXO.
- `.github/skills/modern-search-cluster/SKILL.md` orchestrates impact-based use of the existing discoverability skill and selected MIT AEO Toolkit skills in `.github/skills/`.
- `scripts/modern-search-cluster-audit.mjs` generates Markdown and JSON status reports. It deliberately distinguishes source/config checks from owner actions and external visibility measurements.
- `docs/AI_VISIBILITY_PROMPTS.csv` contains a research hypothesis seed set, not observed search demand. `docs/AI_VISIBILITY_TRACKER.csv` is an evidence ledger and is initially empty.
- `.github/workflows/seo-check.yml` runs SEO/cluster checks on relevant pull requests and main pushes, weekly and manually; reports are uploaded as workflow artifacts and are not committed by CI.
- Actual AI citations, Google Business Profile verification, genuine reviews, third-party mentions, Search Console performance and field Core Web Vitals require independent observations or owner-authorized account data.
