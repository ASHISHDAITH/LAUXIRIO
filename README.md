# Velvet Salon and Spa

A luxury, unisex salon website built with Next.js 16, React 19, TypeScript, Tailwind CSS 4 and React Three Fiber. Its public identity and Seawoods address are owner-confirmed; other operational details and licensed campaign assets remain pending.

## Routes

- `/` — editorial homepage
- `/about`, `/services`, `/gallery`, `/artists`, `/experience`, `/journal`
- `/journal/[slug]` — editorial preview detail with related stories
- `/booking` — appointment request with configured live availability
- `/contact` — owner-confirmed salon address and Google Maps search; phone, email and opening hours remain unavailable
- `/privacy` — booking data summary
- `/admin` — private, noindex salon request management
- `/api/appointments` — appointment options, availability and submissions
- `/api/admin/appointments` — authenticated request management API

## Development

Requirements: Node.js 20.9+ and a PostgreSQL-compatible database.

```powershell
Copy-Item .env.example .env
npm install
npm run db:migrate
npm run dev
```

Configure `.env` before migrating. Use a PostgreSQL provider/database you control; no vendor is selected by this project. Hosting prices, connection limits, backups, data residency and free-tier terms depend on that provider. A local PostgreSQL instance may be used for development.

Required environment variables:

- `DATABASE_URL` — server-only Postgres connection string
- `SALON_LOCATIONS_JSON` — verified location IDs and public labels
- `SALON_STYLISTS_JSON` — verified stylist IDs and public labels
- `SALON_WEEKLY_AVAILABILITY_JSON` — actual weekly appointment start times keyed by ISO weekday (`1` Monday through `7` Sunday); values use 24-hour `HH:mm`
- `SALON_SERVICE_DURATION_MINUTES_JSON` — verified service durations in minutes, keyed by every configured service ID
- `SALON_TIME_ZONE` — verified IANA timezone for the salon's date and opening schedule
- `ADMIN_API_TOKEN` — random secret of at least 32 characters for `/admin`

Optional:

- `NEXT_PUBLIC_SITE_URL` — actual canonical production origin, set before building for absolute metadata, structured data and sitemap URLs
- `RESEND_API_KEY`, `SALON_NOTIFICATION_EMAIL`, `EMAIL_FROM` — all three are required to send salon-side email notifications

Example configuration **format only** (do not copy unverified location, staff or opening hours into production):

```dotenv
SALON_LOCATIONS_JSON=[{"id":"verified-location-id","label":"Verified public location"}]
SALON_STYLISTS_JSON=[{"id":"verified-stylist-id","label":"Verified stylist name"}]
SALON_WEEKLY_AVAILABILITY_JSON={"1":["09:30","11:00"],"2":["09:30","11:00"]}
SALON_SERVICE_DURATION_MINUTES_JSON={"signature-cut":60,"dimensional-colour":90,"hair-scalp-ritual":60,"grooming-ritual":45,"bridal-beauty":120,"consultation":30}
SALON_TIME_ZONE=Area/City
```

The duration values above are format examples only; replace them with verified service durations. Availability checks and admin confirmation prevent overlapping confirmed appointments using those configured durations.

Generate a strong admin token locally:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Never commit `.env` or paste secret values into source files. Admin access uses a bearer token held only in the current `/admin` page session; the API compares it server-side.

## Appointment workflow

1. Booking options come only from the salon's configured locations and stylist roster.
2. Available times are derived from configured weekly openings in the salon's configured IANA timezone minus confirmed database appointments. No demo times are presented as live availability.
3. The server validates the chosen date, time, location, stylist and service and persists a pending request in PostgreSQL.
4. The salon reviews requests at `/admin` and can confirm or cancel them. Confirmations are serialized per stylist, checked against existing appointment durations across locations, and protected against duplicate exact slots by a database unique index. The customer is told that a request is pending, not booked.
5. Idempotency keys and an active-customer/slot constraint guard retries and duplicate requests.

Apply schema changes with `npm run db:migrate`. The migration is safe to rerun; if upgrading a database with appointments created before service durations were stored, set a verified duration for each existing row before rerunning. Database backups, access control, encryption in transit/at rest and legally appropriate retention/deletion policies must be configured with the chosen database provider. This code does not automatically delete personal data.

Email is optional and uses the Resend REST API only when all three email variables are present. The integration sends new-request notifications to the salon, not appointment confirmations to customers. The pricing page currently lists a Free tier ($0, up to 3,000 transactional emails/month and 100/day) and Pro at $20/month for 50,000; verify current terms before adoption: [Resend pricing](https://resend.com/pricing) (checked 2026-11-24). Email delivery is not required for database persistence.

## Media and content readiness

Fourteen Pexels images are locally optimized with source and platform-license records, but separate model/property releases and other third-party permissions remain pending review. They are illustrative references only, not Velvet Salon and Spa staff, clients, results, campaign work or actual premises. Eight placements remain unverified placeholders: three artist portraits, two actual-studio images and three lookbook images without a suitable verified candidate. Image metadata and explicit rights evidence/status are centralized in `src/config/media.ts`; page copy remains in `src/config/content.ts`. The source/license register and candidate decisions are in [ASSET_REGISTER.md](./ASSET_REGISTER.md), the photography brief is in [docs/MEDIA_SHOT_LIST.md](./docs/MEDIA_SHOT_LIST.md), and the creative guidance is in [docs/MEDIA_ART_DIRECTION.md](./docs/MEDIA_ART_DIRECTION.md). Run `npm run audit:media` to check local paths, metadata, repeated sources, third-party rights evidence and video configuration; the current report is [docs/MEDIA_AUDIT.md](./docs/MEDIA_AUDIT.md). No Velvet Salon and Spa-owned campaign, staff, client-result, or actual studio media has been supplied, and the optional hero video remains unconfigured. Keep the visible stock disclosures until rights review is complete.

## Business identity and location

The public business name and formatted postal address are owner-confirmed and centralized in `src/config/business.ts`. The address is Shop No. 4, Krishna Changa Naik Marg, Seawoods West, Sector 44A, Seawoods, Navi Mumbai, Maharashtra 400706, India. “Get Directions” opens a Google Maps search for that address; it is not represented as a verified business-place pin. The configured `BeautySalon` JSON-LD contains only that confirmed name/address and Maps search URL. Telephone, email, opening hours, staff identities, service durations/prices and production domain remain unconfirmed and are not invented. The repository has no `LICENSE`; choose a license before reusing or distributing its code.

## Commands

```powershell
npm run lint
npm run build
npm run start
npm run db:migrate
npm run audit:media
npm run seo:audit
npm run seo:check
```

`npm run audit:media` writes `docs/MEDIA_AUDIT.md`. It exits with code 1 while unverified placeholders, pending rights evidence or structural errors remain; this is an intentional production-readiness gate, not a claim that the current placeholders are licensed or cleared.

The SEO commands inspect a built local site; start it first with `npm run start -- --hostname 127.0.0.1 --port 3100`. They write `docs/SEO_AUDIT.md`. `seo:check` fails on technical errors. Title/description length guidance is reported as a recommendation, and a missing production origin is reported without substituting a made-up domain. GitHub Actions performs lint, build and the same route/schema/sitemap/robots checks on relevant pull requests and pushes to `main`.

The pinned MIT `discoverability` skill is installed at `.github/skills/discoverability/`; its upstream files and revision are recorded in `UPSTREAM.md`. Copilot instructions require it on relevant content and SEO changes. Metadata is maintained in `src/config/seo.ts`; the shared route inventory is `src/config/seo-routes.json`. Draft journal articles remain noindex and out of the sitemap until approved. `NEXT_PUBLIC_SITE_URL` is still not set to a verified production domain.


## Homepage hero update

The homepage keeps its full-bleed, locally optimized Pexels craft-detail poster and optional hero-video behavior, and places the locally bundled `public/models/salon-colour-session.glb` in the framed hero visual. The GLB is a stylized procedural concept scene, not an actual Velvet Salon and Spa employee, customer, studio or photograph; it has no skeletal rig or embedded animation clips. Motion is limited to subtle camera drift/parallax and minimal ambient dust. The poster remains behind the scene and is visible during loading or when WebGL/model rendering fails. Its visible illustrative-stock disclosure remains in place because separate model/property and other third-party rights review is pending. The 3D scene is client-only, suspends continuous rendering outside the viewport, supports reduced motion, and uses lower DPR/antialiasing on mobile. The responsive hero puts the booking and menu actions before the model on small screens. The philosophy image remains an illustrative Pexels craft detail. Replace the poster only with owner-approved Velvet Salon and Spa campaign photography and keep its current rights status accurate.

## Phase 2 content and experience

The services, lookbook, artist profiles and journal use shared data/configuration. Service links use only the six IDs already supported by the appointment API; the site does not invent service prices, durations, staff identities or publication dates. The lookbook lightbox supports keyboard controls, focus management and touch swipes. Journal pieces are original draft previews pending owner review. Replace the illustrative media and approve editorial copy before launch.

## Hero campaign video (optional)

The homepage hero supports an optional silent MP4 or WebM campaign loop. Keep `NEXT_PUBLIC_LAUXIRIO_HERO_VIDEO_SRC` unset to use the poster image only. For setup, recommended export settings, reduced-motion behavior and licensing records, see [docs/HERO_MEDIA.md](./docs/HERO_MEDIA.md). The video must be owned by Velvet Salon and Spa or cleared for commercial website use; do not publish stock previews or watermarked footage.

## Modern Search Cluster

The five-system internal framework (SEO, AEO, GEO, AIO and SXO) has a 31-component register in `src/config/modern-search-cluster.json`. Copilot guidance loads the project master skill for relevant changes. Selected MIT AEO Toolkit skills and attribution are kept under `.github/skills/`.

```powershell
npm run search:cluster
npm run search:cluster:strict
```

The first command generates `docs/MODERN_SEARCH_CLUSTER_AUDIT.md` and JSON. The strict command fails only for concrete technical FAIL results. OWNER ACTION and NOT MEASURED statuses are expected until real business/account evidence is available. GitHub Actions runs these checks on relevant PRs/pushes, weekly and manually, and uploads the reports as an artifact.

Read `docs/MODERN_SEARCH_CLUSTER.md` for the 31 components, `docs/AI_VISIBILITY_TRACKING.md` for evidence capture, `docs/LOCAL_SEO_CHECKLIST.md` for owner actions and `docs/SEARCH_PERFORMANCE_SETUP.md` for optional Search Console/Bing setup. This is an internal engineering checklist, not a search ranking score; external citations and search performance are not fabricated.
## AEO brand context

`aeo-foundation.md` is the single AEO context file used by specialist Agent Skills. It references verified business/service facts and clearly labels customer/persona assumptions and unmeasured external visibility.