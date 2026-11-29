# Architecture

## Runtime shape

- Next.js App Router with Server Components by default.
- The homepage is a Server Component. Filters/lightbox, navigation, preloader, booking form and WebGL scene are isolated client components.
- `src/config/media.ts` owns image sources, intrinsic dimensions, alt text and unverified-placeholder status. `src/config/content.ts` owns shared service, artist-role and editorial-preview content. Pages remain Server Components except the interactive filters/lightbox.
- Next Image optimizes remote Unsplash concept images; `next.config.ts` allowlists only `images.unsplash.com`.
- `/journal/[slug]` is statically generated from draft content; publication dates stay unset pending owner approval.
- PostgreSQL is the only persistent appointment store. `DATABASE_URL` is server-only.
- `docs/database.sql` is applied using `npm run db:migrate`; the request handler never writes to the deployment filesystem.
- `/api/appointments` reads salon configuration, calculates available start times using configured service durations, and accepts validated pending requests.
- `/api/admin/appointments` exposes a bearer-token-protected list/status API. `/admin` is a small internal console; staff must enter the token each page session.
- Optional Resend notification runs after persistence. Notification failure does not roll back a valid pending appointment; it is returned and logged without logging customer information.
- `src/config/business.ts` is the canonical source for the owner-confirmed public name and address. The Google Maps action is a search URL, not a verified place pin.
- `src/config/seo-routes.json` is the shared static public-route inventory; `src/config/seo.ts` defines route metadata and generates article metadata from the article content. `src/lib/seo.ts` builds typed metadata and business schema from the configured origin and verified business data.
- `NEXT_PUBLIC_SITE_URL` controls absolute canonical, Open Graph/Twitter, structured-data and sitemap URLs. If it is absent, URL-dependent metadata is omitted and the sitemap is empty rather than using a guessed domain.
- The root layout emits `BeautySalon` JSON-LD from the verified business configuration and a `WebSite` node only when an origin is configured. No unsupported reviews, prices, hours, coordinates, logo or social accounts are emitted.
- `scripts/seo-audit.mjs` audits a built local server using the pinned upstream metadata and JSON-LD scripts plus project-specific checks for route links, headings, image alts, sitemap, robots and business schema. `.github/workflows/seo-check.yml` runs lint/build and both audit commands on SEO-relevant changes.
- `/admin` is marked noindex and excluded from the sitemap. `robots.txt` allows crawlers to read that directive and disallows internal `/api/` endpoints.
- `SALON_TIME_ZONE` controls salon-local date validation and time display; no server or visitor timezone is silently assumed.

## Appointment data flow

```text
BookingForm -> GET /api/appointments (configured options)
            -> GET /api/appointments?date&locationId&stylistId&serviceId (open slots)
            -> POST /api/appointments + Idempotency-Key
               -> server-side config/field/date/schedule validation
               -> PostgreSQL pending request (unique constraints)
               -> optional salon email notification
Admin console -> bearer-authenticated GET/PATCH /api/admin/appointments
```

## Persistence and operations

PostgreSQL is provider-neutral; no database host has been selected. Admin token and database URL must be stored in deployment secret management. The schema indexes active duplicate customer requests and exact confirmed slots; admin confirmation is serialized per stylist and rejects duration-based overlap across locations. Backups, retention, privacy notices, migration rollout and data residency remain operator responsibilities.

## Deliberate content boundaries

The business name and Seawoods postal address are owner-confirmed in `src/config/business.ts`. Telephone, email, public hours, schedule, stylist names, service prices and production URL remain unverified. Booking locations, stylists and weekly opening slots are supplied by server-only environment configuration. Technical SEO checks do not measure rankings, search impressions or AI-citation outcomes.

Current staff portraits, studio photos and lookbook images are marked illustrative placeholders. Editorial pages do not claim publication dates or expert credentials until supplied and approved. Service cards use only IDs supported by the existing booking configuration; the booking API and PostgreSQL workflow are not changed by the Phase 2 UI work.

## Modern Search Cluster

- `src/config/modern-search-cluster.json` is the 31-component registry across SEO, AEO, GEO, AIO and SXO.
- `.github/skills/modern-search-cluster/SKILL.md` orchestrates impact-based use of the existing discoverability skill and selected MIT AEO Toolkit skills in `.github/skills/`.
- `scripts/modern-search-cluster-audit.mjs` generates Markdown and JSON status reports. It deliberately distinguishes source/config checks from owner actions and external visibility measurements.
- `docs/AI_VISIBILITY_PROMPTS.csv` contains a research hypothesis seed set, not observed search demand. `docs/AI_VISIBILITY_TRACKER.csv` is an evidence ledger and is initially empty.
- `.github/workflows/seo-check.yml` runs SEO/cluster checks on relevant pull requests and main pushes, weekly and manually; reports are uploaded as workflow artifacts and are not committed by CI.
- Actual AI citations, Google Business Profile verification, genuine reviews, third-party mentions, Search Console performance and field Core Web Vitals require independent observations or owner-authorized account data.