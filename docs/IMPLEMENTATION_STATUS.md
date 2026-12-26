# Implementation status

> **Superseded (Phase 25).** This log records the booking-era implementation
> (Phases 2–24). The appointment platform — the public booking form,
> `/api/appointments`, the admin appointment API, the `/admin` console, the
> PostgreSQL schema, Redis rate limiting and email/SMS notifications — was
> retired in Phase 25. The site is now a premium marketing site whose only
> conversion path is a WhatsApp click-to-chat enquiry, with approved content read
> from a client-owned, public-read-only Supabase project. The booking references
> below are retained as history, not as the current state. See
> `production/PHASE25_BOOKING_COMPLEXITY_RETIREMENT.md` and
> `production/PHASE25_FINAL_REPORT.md`.

## Completed in this enhancement branch

- Created `enhance/lauxirio-production-readiness` from the clean pushed `main` baseline.
- Removed fabricated New York phone/address/hours and placeholder `.example` canonical URLs from metadata and structured data.
- Removed invented artist names, prices and durations; concept imagery is labeled as placeholder.
- Converted primary content photos to Next Image with an explicit Unsplash host allowlist.
- Replaced demo USD prices, hours and US contact details with consultation/verified-configuration states.
- Split the homepage into a Server Component and small client islands for navigation, filters/lightbox, preloader, booking and hero scene.
- Added mobile/reduced-motion/WebGL 3D fallback and lowered canvas DPR/transmission work.
- Replaced local JSON appointment persistence with PostgreSQL schema, validated API, configured schedules and service durations, idempotency, overlap-safe confirmation, optional salon-side email and admin API/UI.
- Added sitemap/robots behavior using only a configured production URL.
- Added media folders and maintained media register.
- Added architecture, design, quality and project memory documentation.

## Phase 2 experience enhancements

- Centralized image sources, intrinsic dimensions, alt text and placeholder status in `src/config/media.ts`.
- Centralized service, artist-role and editorial-preview content in `src/config/content.ts`; appointment IDs remain aligned with the existing API.
- Reused the service explorer across home and services, and the keyboard/touch accessible lookbook across home and gallery.
- Added artist and studio concept layouts with explicit placeholder disclosures, plus draft journal previews, reading-time estimates and article detail pages.
- Updated the navigation hierarchy to include Lookbook and Journal; retained the booking flow and API unchanged.

## Still blocked on owner-provided information or operations

- Production domain, phone, email, timezone and opening hours.
- Approved staff identities/roster and service descriptions, durations and prices.
- A PostgreSQL database URL, selected provider, production migration and backup/retention policies.
- A strong `ADMIN_API_TOKEN` and staff access/distribution process.
- The salon's verified IANA timezone and configured real weekly start-time schedule.
- Optional Resend account, verified sender/domain and notification recipient.
- Owned/licensed campaign and employee photography/video with creator/license records.
- Owner-approved artist biographies, service descriptions and journal publication dates/content.
- Project license choice; none was added because the owner has not chosen one.

## Not claimed as complete

- No appointment was made against real availability in the absence of a configured database.
- No production mail was sent.
- No stock image has been individually cleared as official Lauxirio media.
- No deployment has been run.

## Phase 3 media readiness

- Added explicit asset provenance/status fields to `src/config/media.ts` while retaining all existing image references as `unverified-placeholder`.
- Added `scripts/audit-media.mjs` and the `npm run audit:media` command; it checks local image/video paths, alt text, declared dimensions, status and provenance fields, and writes `docs/MEDIA_AUDIT.md`.
- Added a complete media shot list, creative direction, source-term research notes and owner acquisition/approval guidance.
- The Phase 3 baseline had 22 unverified image placements, six repeated remote source images, zero broken local media paths and no configured hero video.

## Phase 4 free-source media

- Added seven Pexels photos as locally optimized WebP references with creator, source page, platform-license URL, acquisition date, dimensions, alt text and intended placement. Separate model/property releases and other third-party permissions remain unverified; assets are `licensed-review-pending`, not final production-approved.
- Kept the assets illustrative and added visible hero, service and lookbook disclosures; no stock image is described as LAUXIRIO work, a real client result, a staff member or the actual studio.
- No paid assets or video were added.

## Phase 4B free-source editorial media

- Researched 14 original Pexels asset pages, inspected their images, and recorded source links, creators, original dimensions, placement fit, visible people/branding and selection or rejection reasons in `ASSET_REGISTER.md`.
- Selected and integrated seven additional face-free or face-cropped Pexels references as optimized WebP files. Each is `licensed-review-pending`; all seven Phase 4 assets retain that status as well.
- Updated the homepage and journal/lookbook disclosures so stock is described as illustrative inspiration, not LAUXIRIO premises, staff, campaign work or client results. The lookbook heading no longer implies the grid is verified salon work.
- The audit now records missing third-party rights evidence and detects repeated local as well as remote source files. The expected non-zero exit remains while rights reviews and placeholders are outstanding.
- Eight placements remain unverified: three artist portraits, two actual-studio images and three lookbook images for which a suitable candidate was not verified. The optional campaign video remains disabled.
- Owner still needs to supply genuine campaign, team, client-result and studio photography, plus relevant rights/release evidence; see `docs/MEDIA_SHOT_LIST.md`.

## 3D editorial hero

> Superseded 2026-12-11 by the procedural sculpture — see "Premium art direction + 3D rebuild" below. The GLB is no longer loaded at runtime.

- Integrated the supplied local `salon-colour-session.glb` into the existing Next.js homepage hero in place of its secondary static image. The transparent canvas is layered over the full-bleed poster without a bordered demo card; the poster remains its loading and failure fallback, and optional campaign video behavior is unchanged.
- Added client-only loading/error states, model bounds centering, restrained warm lighting, subtle camera drift/parallax, minimal ambient particles, offscreen render suspension, reduced-motion handling and lower mobile DPR/antialiasing.
- The supplied 304,384-byte GLB is a stylized concept with no image textures, skeletal rig or embedded animation clips. Its forearm/brush geometry lacks animation-safe pivots, so those parts are not animated. The visual is disclosed as a concept, not actual LAUXIRIO staff, clients, premises or photography.
- Mobile layout stacks the eyebrow, headline, existing copy and both hero actions before a separately sized scene. Hero anchors and the booking workflow remain unchanged.
- Browser verification and build/lint outcomes for this integration are recorded in `docs/QUALITY_REPORT.md` after running the checks.

## Velvet Salon and Spa identity

- Updated customer-facing name, accessible brand labels and media disclosures to Velvet Salon and Spa while retaining the LAUXIRIO repository and technical identifiers.
- Centralized the owner-confirmed address in `src/config/business.ts`; the displayed Maps action is a search constructed from that address, not a verified exact place pin.
- Added address displays and directions links to the global footer, About, Experience and Contact pages. The booking selector/API remains environment-configured and was not changed.
- Updated page metadata and local `BeautySalon` structured data with the confirmed name and postal address only. The Maps search URL is included; no phone, opening hours, coordinates, rating or social profile is asserted.
- Phone, email, public hours, staff identities, schedule and production domain remain unconfirmed.

## SEO automation and developer credit

- Installed the pinned `k97/skills` `discoverability` skill under `.github/skills/discoverability/`; the upstream scripts, references and MIT license are retained with revision/version provenance.
- Added a shared route inventory, page/article metadata configuration and typed metadata/schema helpers. Business JSON-LD uses only the owner-confirmed name, postal address and Maps search URL.
- Added an original text-led local social image, per-route Open Graph/Twitter metadata, canonical URLs when the site origin is configured, and one shared route list for static params and sitemap output.
- Journal articles remain draft/noindex until approved and are omitted from the indexable sitemap. `/admin` is noindex; `/api/` is disallowed in robots.txt.
- Added `npm run seo:audit`, `npm run seo:check` and a GitHub Actions workflow for lint/build/production-route SEO checks. The production domain remains unconfigured, so deployment URLs are not invented.
- Added the exact global footer credit “Made with care by AESTHENIXtech”, linked to `https://aesthenixtech.com`.

## Modern Search Cluster

- Five-system/31-component framework: added on feature branch `feat/modern-search-cluster`.
- Specialist skills: selected upstream AEO Toolkit skills under MIT, pinned to commit `d76492eb9eb8dee414f41bfdb2a8ac7e23d80437`.
- Automation: master Copilot skill, source-of-truth registry, generated audit commands and scheduled GitHub Actions artifact.
- External reputation and AI visibility are not measured from local source code.

## Premium art direction + 3D rebuild (2026-12-11)

- Replaced the GLB-based hero scene with a **code-generated sculptural installation** in `src/components/SalonHeroScene.tsx` — 76 `TubeGeometry` satin hair strands over a `LatheGeometry` basin, warm studio lighting and a self-contained `<Environment>` light rig. No third-party asset, licence or release obligation. Details in `production/THREE_D_IMPLEMENTATION_REPORT.md`.
- Diagnostic finding recorded in `production/THREE_D_MODEL_DIAGNOSTIC.md`: `salon-colour-session.glb` is a `trimesh` low-poly export with 141 meshes, 15 unnamed materials, **0 textures, 0 animations, 0 skins**. No `AnimationMixer` is created anywhere and no character animation is implied; only scene movement (turntable, float, camera parallax) is used.
- Hero reassessed: editorial left column with a capped measure, primary booking action and secondary menu action, and the sculpture composed into the right of the frame behind nested `mask-image` gradients — not a floating panel.
- Unified mixed stock/placeholder photography under one editorial grade (`--campaign-grade`) across services, lookbook and artists in `src/app/globals.css`.
- Refined the craft/philosophy transition and made booking availability feedback neutral (grey guidance vs red error) in `BookingForm.tsx`.
- Rebuild report: `production/PREMIUM_DESIGN_REBUILD.md`. Browser evidence: `production/VISUAL_REGRESSION_REPORT.md`. Final status/acceptance table: `production/FINAL_IMPLEMENTATION_STATUS.md`.
- Booking backend remains unconfigured (`/api/appointments` → 503); no booking API, schema or service ID was changed. No rights were marked approved; nothing was staged, committed, pushed or deployed.

## Free procedural salon cut / colour / finish study (2026-12-26)

- Replaced the sculptural strand-only craft display with an original browser-generated salon scene in `src/components/SalonClientCutColourScene.tsx`, loaded through the existing client-only `SalonHeroScene.tsx` boundary.
- Uses existing React Three Fiber and Three.js dependencies only: no paid asset service, paid model hosting, third-party GLB, new npm package or additional runtime network request.
- Includes a stylized seated client and chair, stylist arms, comb, pivoted scissors, long/short hairstyle geometry, separate caramel highlight strands and a colour brush.
- The existing GSAP scroll progress now maps to three stages: Cut (long-to-short hairstyle and scissors), Colour (brush pass and progressive highlight reveal), and Finish (final style reveal).
- Preserves the original artwork fallback, reduced-motion handling, responsive DPR, WebGL context-loss fallback, accessible text outside the canvas and offscreen render suspension.
- The procedural character is a stylized marketing concept, not a photoreal human model, actual employee, customer, salon interior or real service footage. The cutting/colour beats are simplified visual animation, not physically accurate hair simulation.
- Source files updated on feature branch `feat/free-salon-cut-colour-scene-20261226`. GitHub Actions Free CI passed lint, type check, unit tests and the Next.js production build. Cloudflare build verification passed type check, lint, unit tests, Next.js build and the OpenNext Worker output build; the workflow also confirmed it did not deploy. Bundle analysis and the SEO route/metadata audit passed. Lighthouse mobile measurement is still running, and visual browser review remains outstanding.
