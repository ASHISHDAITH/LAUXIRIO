# Quality report

> **Superseded (Phase 25).** This log records booking-era verification
> (Phases 2–24): appointment options, the booking form, the PostgreSQL/Redis
> backend and email notifications. Those were retired in Phase 25; the current
> gate is the fourteen-category `npm run quality`
> (`production/PHASE25_TEST_MANIFEST.json`: 14/14 PASS, exit 0). The booking and
> appointment references below are retained as history. See
> `production/PHASE25_BOOKING_COMPLEXITY_RETIREMENT.md`.

## Verification

- `npm.cmd run lint` — passed.
- `npm.cmd run build` — passed, including TypeScript checks and static page generation.
- Production route smoke test — `/` and `/about` returned 200; appointment options returned the expected 503 without salon/database configuration; the admin API returned 401 without a token.
- Unknown one- and multi-segment routes — return HTTP 404 through the Next.js proxy and render the app's not-found page.
- Browser checks — at 375px the document has no horizontal overflow, hero poster images load, the optional video remains absent when unconfigured, reduced-motion disables hero entrance animation, and non-hero booking/link styles remain intact. Mobile navigation opens/closes with Escape; service and gallery filters work.
- Hero video failure handling — verified with a temporary missing-media URL: the request fails and the video element is removed while the poster remains. Successful playback and data-saver behavior remain unverified because no licensed video is available.
- Phase 2 `npm.cmd run lint` and `npm.cmd run build` — passed; the build generated all three journal detail routes.
- Phase 2 route smoke test — `/`, all content routes, and all three `/journal/[slug]` pages returned 200. Journal draft pages are marked noindex until owner approval.
- Responsive browser check — `/`, `/services`, `/gallery`, `/artists` and `/journal` had no horizontal overflow at 360, 390, 430, 768, 1024, 1440 and 1920 CSS-pixel viewport widths.
- Interaction checks — service and lookbook filters update the visible results; lightbox arrow keys advance, Escape closes and restores focus; mobile navigation opens, Escape closes and restores focus.
- Phase 2 media check — all eight lookbook images loaded through Next Image in the browser. They were unverified placeholders at that time; loading success is not a license or endorsement check.
- Database concurrency, duration-overlap and confirmation tests — not run; they require a configured PostgreSQL instance.
- Production email delivery — not run; it requires a verified Resend sender and credentials.

## Known limitations

- Booking routes return a configuration error until environment variables and the SQL migration are applied.
- Availability and overlap checks depend on accurate salon schedule and service-duration configuration.
- No automated retention/deletion job exists.
- Resend notification delivery is optional, salon-side only, and not a customer confirmation.
- External Unsplash photos remain unverified concept media pending approved replacements.
- Booking options remain unavailable in browser testing until the owner configures the database, locations, staff and schedule; the expected unconfigured API response is HTTP 503.
- Journal articles are draft previews, without publication dates or expert credentials, pending owner review.
- No application license has been selected.

## Phase 3 baseline media audit

- The Phase 3 baseline audit found 22 image placement entries, 0 approved assets, 22 unverified placeholders, 6 repeated remote source images, 0 broken local media paths and no configured hero video.
- Alt descriptions and declared image dimensions exist for all current entries. This audit checks declared dimensions and local file existence; it does not inspect intrinsic pixels, remote availability, visual crops, actual license terms or video playback.
- `npm.cmd run lint` — passed after the Phase 3 audit implementation.
- `npm.cmd run build` — passed with TypeScript checks and static page generation after the Phase 3 media-config changes.
- The audit's missing-video-path check was exercised with a temporary environment override and correctly reported a missing local file; the environment was restored and the generated report rerun.
- No Phase 3 browser visual QA was run because no approved media/video was added and no UI behavior changed. The previous responsive, image-loading and reduced-motion checks above are from the existing implementation, not evidence that future campaign files have been verified.

## Phase 4 media update

- Seven Pexels images were converted to local WebP files; the remaining placements are intentionally unverified placeholders and no hero video is configured.
- `npm.cmd run audit:media` — regenerated `docs/MEDIA_AUDIT.md`; it exits with code 1 because 7 assets await third-party rights review and 15 unverified placeholders remain. The audit found 0 approved assets, 7 source/platform-license URL records, 0 structural errors, 0 broken local files, 3 repeated remote sources and no configured hero video.
- `npm.cmd run lint` — passed.
- `npm.cmd run build` — passed with TypeScript checks and static page generation.
- Responsive browser checks at 1440×900, 768×1024 and 390×844 — all seven local WebP images loaded at each size, the stock disclosure was visible, and none of the viewports had horizontal overflow. The desktop and mobile hero layouts were also reviewed by screenshot.
- The homepage availability request returned the expected HTTP 503 because salon/database configuration is not present; booking APIs and forms were not changed.
- No production photography, model/property release records, or hero video were supplied; the Pexels images remain pending rights review, illustrative only, and must not be presented as LAUXIRIO work.

## Phase 4B free-source editorial media

- Reviewed 14 original Pexels asset pages and inspected the photographs; selected seven and rejected seven for visible faces, branding, saturated colour, visual mismatch or redundant photoshoot. Source pages, creators, original dimensions, placements and decisions are recorded in `ASSET_REGISTER.md`.
- Added seven optimized local WebP references. Together with the original seven, all 14 remain `licensed-review-pending`; no separate model/property releases or other third-party rights evidence were verified.
- `npm.cmd run audit:media` regenerated `docs/MEDIA_AUDIT.md` and exited 1 as intended: 0 approved, 14 pending rights review, 14 missing third-party rights evidence, 8 placeholders, 0 structural errors, 0 broken local files, 0 repeated image sources and no campaign video.
- `npm.cmd run lint` — passed.
- `npm.cmd run build` — passed with TypeScript checks and static page generation after the final disclosure styling update.
- Production browser checks — `/`, `/services`, `/gallery`, `/artists`, `/experience`, `/journal` and all three journal detail routes returned HTTP 200 at all seven requested viewport sizes (63 route/viewport checks); no horizontal overflow was observed.
- Image check — all 56 rendered image instances across those nine routes loaded; no broken image paths were observed. Layout-shift observers recorded 0 shifts on the homepage, lookbook and a journal detail page during image loading.
- Interaction checks — service filter and lookbook filter update results; the lightbox advances with ArrowRight, closes with Escape and restores focus. Stock disclosures are visible at 10px on image overlays and 12px for inline disclosures at mobile and desktop sizes.
- The site has no `/studio` route; its existing studio page is `/experience`, which was checked instead. The `/booking` page returned HTTP 200; `/api/appointments` returned the expected HTTP 503 because database/salon configuration is not available in this environment. Booking code was not changed.
- Artist portraits and actual studio imagery remain owner-provided requirements; three lookbook placements, campaign media and the optional hero video remain unresolved. No stock is represented as LAUXIRIO staff, premises or verified client work.

## Supplied 3D salon hero

- `npm.cmd run lint` — passed.
- `npm.cmd run build` — passed with TypeScript checks and static page generation.
- Production HTTP checks — `/` returned 200; `/models/salon-colour-session.glb` returned 200 as `model/gltf-binary`, 304,384 bytes.
- Browser checks at 1920×1080, 1440×900, 1024×768, 768×1024, 430×932, 390×844 and 360×800 — the GLB loaded, no horizontal overflow or heading/scene collision was observed, and both required hero links remained `#booking` and `#services`. On all mobile sizes the booking and menu actions preceded the scene.
- Interaction checks — the booking and menu links navigated to `#booking` and `#services`. With reduced motion emulated, the scene still loaded and the hero entrance animation was disabled.
- Fallback checks — with WebGL context creation disabled, the campaign poster loaded, no canvas/model request was made, and the accessible status reported WebGL unavailability. With a deliberately invalid GLB response, the poster remained loaded, the scene status reported the load failure, and no uncaught browser page error occurred.
- Screenshot review — desktop hero at 1280×900 and mobile hero at 390×844. The mobile layout keeps the headline and both actions above the framed concept scene.
- The main browser pass had no uncaught page errors, failed requests or failed GLB/texture requests. It did log the expected HTTP 503 from the unconfigured appointment API; booking/database configuration was intentionally not changed. The scene runtime also emitted a Three.js `Clock` deprecation warning from the installed rendering stack.
- The GLB is stylized, contains no textures, rig or animation clips, and its forearm/brush meshes are not animated. The Pexels poster remains illustrative stock with third-party rights pending.

## Launch gate

Do not represent this concept website as an operating salon until operational business facts, approved media, database/security operations, legal privacy terms, email sender and production URL are configured and verified.

## Velvet Salon and Spa identity update

- The site uses the owner-confirmed public name and postal address from `src/config/business.ts`; the Maps action is an address search and is not described as an exact verified place pin.
- Address displays, metadata and local-business structured data use the same centralized data. No phone, public hours, coordinates, review ratings or social accounts were added.
- Booking form, API, database schema, service IDs, and request-confirmation behavior were not changed.
- `npm.cmd run lint` — passed.
- `npm.cmd run build` — passed, including TypeScript checks and static page generation.
- Production browser checks — 13 public routes, including all three journal detail pages, returned HTTP 200 at all seven requested viewport sizes (91 route/viewport checks); no horizontal overflow was observed.
- Location checks — the formatted address matched on the homepage footer and on About, Experience and Contact. Every Get Directions link used the owner-provided Google Maps search URL. Rendered `BeautySalon` JSON-LD contained the confirmed name and postal address without an unverified phone, hours, coordinates, rating or social profile.
- Hero/header checks — the local GLB returned HTTP 200 and the canvas rendered at 360×800, 390×844 and 1440×900. The mobile navigation opened. No uncaught browser page errors were observed; the unconfigured appointment API returned its expected HTTP 503 and the installed Three.js stack logged its existing `Clock` deprecation warning.

## SEO automation and AESTHENIXtech footer credit

- `npm.cmd run lint` — passed.
- `npm.cmd run build` — passed with TypeScript checks and static page generation, using `http://127.0.0.1:3100` only as a loopback test origin. No production domain is configured.
- `npm.cmd run seo:audit` and `npm.cmd run seo:check` — both passed against the built production server. The generated `docs/SEO_AUDIT.md` covers 10 configured public routes, all three linked journal drafts, and `/admin`; it reported 0 errors, warnings or recommendations. Canonicals, Open Graph/Twitter URLs and image, local business schema, sitemap and robots were checked against the loopback test origin.
- Social image check — `/og-image.png` returned HTTP 200 as `image/png` (59,428 bytes).
- Browser responsive checks — all 13 public routes, including the three journal details, returned HTTP 200 at 360×800, 390×844, 430×932, 768×1024, 1024×768, 1440×900 and 1920×1080 (91 route/viewport checks). No horizontal overflow or H1-count failures were observed.
- Footer credit — every checked public route displayed exactly one “Made with care by AESTHENIXtech” link with the requested destination and safe new-tab attributes. On all three mobile widths the booking CTA remained visible before the 3D canvas.
- Homepage screenshot review — the supplied salon concept rendered in the client-side canvas; the existing campaign poster and stock/concept disclosures remained visible.
- Booking/database writes were not exercised. A standalone browser reload returned HTTP 503 from the existing appointment-options API without salon/database configuration; the booking API and database were not changed. The browser route sweep itself recorded no failed page responses.
- Search Console, analytics, a verified production origin and real search performance were not available or measured. Journal entries remain draft/noindex until owner approval.

## Modern Search Cluster implementation (PR #8)

- Added a machine-readable register containing all 31 components across SEO, AEO, GEO, AIO and SXO.
- Added the project master Copilot skill and selected MIT Agent Skills from `jstanx/aeo-toolkit`, pinned at `d76492eb9eb8dee414f41bfdb2a8ac7e23d80437`, preserving shared references, scripts, templates, MIT licence and provenance.
- Added `scripts/modern-search-cluster-audit.mjs`, npm commands `search:cluster` and `search:cluster:strict`, and documentation for brand facts, topic hypotheses, owner local SEO actions, AI prompt evidence and search performance setup.
- Extended Copilot repository instructions and GitHub Actions for impact-based cluster audits, weekly/manual checks and report artifact upload.
- Validation status for this PR must be taken from the actual PR checks and generated workflow artifact. No local machine build/browser test is claimed by this documentation update.
- External AI citations/recommendations, third-party mentions, reviews, Google Business Profile verification, Search Console, backlinks and field Core Web Vitals remain OWNER ACTION or NOT MEASURED until evidence exists.
## Modern Search Cluster CI verification (PR #8, workflow run #6)

- GitHub Actions: [SEO checks run #6](https://github.com/ASHISHDAITH/LAUXIRIO/actions/runs/46202746927) — **passed** on commit `689918ecc2157f9f04c97f1a8a9d434dbd8af6c9`.
- `npm ci` — passed.
- `npm run lint` — passed.
- `npm run build` — passed.
- `npm run seo:audit` — passed against 14 routes: 10 configured public routes, 3 linked journal drafts and the private admin route; 0 errors, 0 warnings, 0 recommendations and 1 loopback-origin configuration notice.
- `npm run seo:check` — passed with the same results.
- `npm run search:cluster` and `npm run search:cluster:strict` — passed; all 31 components assessed, 1 PASS, 20 PARTIAL, 0 FAIL, 6 OWNER ACTION and 4 NOT MEASURED. Required-file failures: 0.
- The generated reports were uploaded as artifact [modern-search-cluster-6](https://github.com/ASHISHDAITH/LAUXIRIO/actions/runs/46202746927/artifacts/15286068224).
- CI used `http://127.0.0.1:3100` as a loopback test origin. No production domain, Search Console, Google Business Profile, external AI citations, backlinks, reviews or field Core Web Vitals were measured.
- The 31-item results are internal readiness statuses, not search-engine ranking scores or guarantees.

## Contact page visit information (PR #9)

- Added a server-rendered "Visit information" section to the Contact page covering appointment-request status, service/pricing confirmation, unpublished opening hours and the absence of a supplied public telephone number.
- Kept the existing owner-confirmed postal address, Google Maps address-search link and appointment-request CTA unchanged. No FAQPage schema, booking API, database, service ID or business configuration changes were made.
- GitHub Actions [SEO checks run #10](https://github.com/ASHISHDAITH/LAUXIRIO/actions/runs/46206205539) — **passed** on the Contact-page implementation commit. Dependency installation, lint, production build, SEO audits and Modern Search Cluster audits all succeeded.
- `npm run seo:audit` and `npm run seo:check` — passed against 14 routes (10 configured public routes, 3 linked journal drafts and the private admin route), with 0 technical errors, 0 warnings, 0 recommendations and 1 loopback-origin configuration notice.
- `npm run search:cluster` and `npm run search:cluster:strict` — passed; 31/31 components assessed: 1 PASS, 20 PARTIAL, 0 FAIL, 6 OWNER ACTION and 4 NOT MEASURED. These are internal readiness statuses, not ranking scores.
- The run used `http://127.0.0.1:3100` as a loopback test origin. No production domain, external search ranking, AI citation, analytics, customer-review or field Core Web Vitals results were measured.
- A dedicated cross-device browser visual/interaction review for this Contact-page section has not been run; CI confirms install, lint, build and repository audits only.
- Search readiness reports were uploaded as artifact [modern-search-cluster-10](https://github.com/ASHISHDAITH/LAUXIRIO/actions/runs/46206205539/artifacts/15287851175).

## Hero concept presentation polish (2026-11-29)

- Removed the secondary scene's CSS card border/backplate so the local GLB composes over the full-bleed campaign poster. The stylized-concept and not-actual-staff/premises disclosures remain visible; no model geometry, materials, animation, campaign video, poster asset or rights status changed.
- `npm.cmd run lint` — passed.
- `npm.cmd run build` — passed with TypeScript checks and static page generation.
- `npm.cmd run seo:audit -- --base-url http://127.0.0.1:3100` and `npm.cmd run seo:check -- --base-url http://127.0.0.1:3100` — passed against the built local production server: 14 routes checked, 0 errors, 0 warnings and 0 recommendations. `NEXT_PUBLIC_SITE_URL` remains unconfigured, so the audit records one configuration notice; the loopback origin is not a production domain.
- `npm.cmd run search:cluster` — assessed all 31 components: 1 PASS, 20 PARTIAL, 0 FAIL, 6 OWNER ACTION and 4 NOT MEASURED.
- Browser checks at 1440×900 and 390×844 — canvas and poster loaded, disclosures remained visible, no horizontal overflow was observed, and mobile booking/menu actions remained above the scene. Reduced-motion emulation disabled the hero entrance animation while preserving the poster and concept canvas.
- No new production media or rights evidence was supplied. The GLB remains a stylized static concept with no haircut/colour/styling animation; Pexels media remains pending rights review. Browser logs still include the expected unconfigured appointment API HTTP 503 and the installed Three.js `Clock` deprecation warning.

## Premium art direction + 3D rebuild (2026-12-11)

- Replaced the GLB hero scene with a code-generated procedural sculpture; the GLB is no longer requested at runtime. Diagnostic evidence (141 meshes, 15 unnamed materials, 0 textures, 0 animations, 0 skins, `trimesh` generator) is in `production/THREE_D_MODEL_DIAGNOSTIC.md`. No animation clips exist, so no `AnimationMixer` is created and no character animation is claimed.
- Applied one shared editorial image grade (`--campaign-grade`) to `.service-image img`, `.gallery-item img` and `.expert-image img`; converted the booking availability message to neutral guidance (grey) with a dedicated error state.
- `npm.cmd run lint` — passed (exit 0).
- `npm.cmd run build` — passed (exit 0): `✓ Compiled successfully in 12.6s`, static generation 24/24.
- Local production server — `npm run start` ready in ~0.8 s on `http://localhost:3000`.
- Headless-Chrome (CDP) browser verification at 1440×900, 1024×768, 768×1024, 390×844 and 320×720 — the WebGL canvas painted in **all five** viewports (`paintedWithinTimeout: true`), `horizontalOverflow: 0` at every width, and all `18/18` images loaded. No uncaught page exceptions. Evidence: `production/screenshots/verification.json` and `production/VISUAL_REGRESSION_REPORT.md`.
- The only console error and the only failed request, in every viewport, is the pre-existing unconfigured `GET /api/appointments` → HTTP 503; `BookingForm` degrades gracefully. This is BLOCKED on owner configuration, not a regression. Non-blocking noise: the installed Three.js `Clock` deprecation and a SwiftShader `GPU stall due to ReadPixels` message.
- Mobile (390 / 320) stacks eyebrow, headline, copy, the primary booking action and the secondary menu action **before** the sculpture; no text/visual overlap and no horizontal scroll.
- No dependency was added or upgraded; booking API, schema, service IDs, routes and business facts were unchanged. Nothing was staged, committed, pushed or deployed.
