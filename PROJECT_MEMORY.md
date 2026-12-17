# Project memory

- The public business name is Velvet Salon and Spa. Preserve the existing repository identity and Next.js 16 App Router; do not replace the project with a starter template.
- Use server components by default; isolate only the WebGL scene, the inquiry composer, nav, gallery and filters as client UI (there is no booking form).
- The owner-confirmed address, audience, Google Maps business listing and listed daily hours are centralized in `src/config/business.ts`. The listing is the owner's supplied `https://share.google/KMmaQpsQDrFtdXTSc` link. Never invent phone, email, staff, prices, domain or live appointment slots.
- There is no booking workflow (retired in Phase 25). The only conversion path is a WhatsApp click-to-chat inquiry; the verified number resolves from Supabase `site_settings.whatsapp_number` to the server-only `WHATSAPP_NUMBER` and then to none, and is never invented. Approved content is read from a client-owned, public-read-only Supabase project (RLS, select-only policies).
- There is no `/admin` console, no appointment API and no email/SMS notification system; do not reintroduce one. `GET /api/health` is the only route handler.
- All 22 public placements are original, project-owned SVG artwork under `public/media/original/` (authored by `scripts/generate-original-media.mjs`); the earlier Pexels and Unsplash references are `REMOVED_FROM_PUBLIC_USAGE` and archived in `ASSET_REGISTER.md` (nothing was deleted). Never describe the artwork as real photography, staff, clients, results, campaign work or actual premises.
- Image sources and metadata belong in `src/config/media.ts`; page service/editorial content belongs in `src/config/content.ts`. Keep placeholder disclosures until assets are licensed/approved.
- Media records use `approved-owned`, `approved-licensed`, `licensed-review-pending` or `unverified-placeholder`; never mark an asset approved without supporting rights evidence. Run `npm run audit:media` after media changes and keep `ASSET_REGISTER.md`, `docs/MEDIA_AUDIT.md` and the shot list aligned.
- No client-supplied photography, staff portraits, client results, actual studio photography or hero video exists yet; each swap must carry documented rights/consent evidence before any status change. Do not enable the optional hero video or purchase assets/subscriptions until the owner provides/approves the files and rights.
- Keep generic artist roles only until identities and biographies are confirmed; journal drafts must not imply publication dates or expert credentials.
- Service UI uses the six shared service IDs; `src/lib/booking-config.ts` no longer exists. Do not reintroduce booking/backend behavior without a separate request.
- New public route prefixes must be allowed explicitly by `src/proxy.ts`; `/journal/*` is enabled for generated article previews.
- The homepage hero's secondary visual is a **procedurally generated WebGL sculpture** in `src/components/SalonHeroScene.tsx` (owned geometry: satin hair strands over a polished basin). It replaced the local `public/models/salon-colour-session.glb`, which is now retained only as history. The GLB is a `trimesh` low-poly export with 141 meshes, 15 unnamed materials, no textures, no rig and no animation clips (`production/THREE_D_MODEL_DIAGNOSTIC.md`).
- Do not load the GLB in the hero, do not create an `AnimationMixer`, and do not imply character animation or realistic haircut motion. Only scene movement (turntable rotation, gentle float, pointer camera parallax) is legitimate. Keep the poster beneath the transparent scene as the loading/WebGL fallback, and keep the scene described as generated geometry, not actual staff, clients, premises or photography.
- Preserve reduced-motion (`frameloop="demand"`), offscreen render suspension (`frameloop="never"`), responsive DPR, the accessible scene description, and enquiry/menu actions before the scene on mobile. One shared editorial image grade (`--campaign-grade`) unifies mixed photography across services, lookbook and artists.
- Read `AGENTS.md` and the installed Next.js docs before framework/API changes.
- Keep quality claims aligned with actual lint/build/browser/database test evidence in `docs/QUALITY_REPORT.md`.
- For relevant content, route, media, navigation, metadata, structured-data, sitemap or robots changes, load `.github/skills/discoverability/SKILL.md`, update `src/config/seo.ts` from real shared content, run both SEO audits and lint/build, and refresh `docs/SEO_AUDIT.md`. Do not invent a production origin or index unapproved journal drafts.
- The SEO route inventory is `src/config/seo-routes.json`; `NEXT_PUBLIC_SITE_URL` is still unconfigured. Search Console/Analytics and external search performance have not been accessed.
- The shared footer includes the owner-requested “Made with care by AESTHENIXtech” link; preserve its exact visible wording and destination.

- The 31-component Modern Search Cluster register is `src/config/modern-search-cluster.json`; the master Copilot skill is `.github/skills/modern-search-cluster/SKILL.md`.
- Selected AEO/GEO/AIO specialist skills are pinned to `jstanx/aeo-toolkit` commit `d76492eb9eb8dee414f41bfdb2a8ac7e23d80437` under the MIT licence; see `.github/skills/aeo-toolkit-UPSTREAM.md` and preserve attribution.
- `npm run search:cluster` generates the internal 31-item status report; `npm run search:cluster:strict` fails on concrete technical FAIL items. External SEO/AI visibility, reviews, backlinks and field data require independent evidence.
- Weekly GitHub Actions reports are uploaded as workflow artifacts; no report is automatically committed to main.
- Phase 30 homepage direction: dark-luxury editorial salon, informed by the uploaded master prompt, dark-luxury/HAAR reference and the 24 Nov 2026 Top 50 benchmark. The homepage now prioritises the salon proposition, the six existing service records, the owned 3D hair-scene component, the location and an honest WhatsApp enquiry path. Keep the header/footer and other routes compatible.
- Phase 30 visual assets: `public/media/campaign/hero-model.webp` and `interior-concept.webp` are OpenAI-generated concept placeholders, not actual salon photography, staff, clients, service results or the premises. They are deliberately `unverified-placeholder` in `src/config/media.ts`; preserve the visible disclosures and do not mark approved without owner review/evidence.
- The HAAR template is used as a UI reference only. `vendor/haar-ui-reference/` contains its MIT design contract and license; do not import its Opencals booking dependency, account, checkout, payment or backend code into LAUXIRIO. Adapt the arch motif, plate captions, numbered editorial hierarchy, squared controls and restrained motion to Velvet's dark palette.
- Read `docs/PHASE30_HOMEPAGE_REFERENCE_DECISIONS.md`, `production/PHASE29_VISUAL_ASSET_DIRECTION.md`, and `vendor/haar-ui-reference/ADAPTATION.md` before future homepage/media revisions. The only enquiry conversion remains the existing WhatsApp click-to-chat component; no online booking confirmation is implemented.


- Phase 31 homepage design (2026-12-14): read `docs/PHASE31_HOMEPAGE_REDESIGN.md` before further homepage visual work. The homepage now uses a full-height editorial portrait, an image-led four-service menu with two additional service links, a secondary procedural 3D craft panel, a studio-atmosphere panel, verified Seawoods address and the existing WhatsApp enquiry flow.
- Phase 31 media: six Pexels stock placeholders are registered as `licensed-review-pending`. They are illustrative only and do not represent Velvet staff, customers, completed work or the actual premises. The stock disclosures are visible in the homepage. Pexels free-use status does not verify separate model/property releases; do not mark these assets approved until review and owner sign-off are recorded.
- Phase 31 remains frontend-only. Preserve the read-only Supabase content reader, verified business facts, existing WhatsApp click-to-chat behavior, no-online-booking status, SEO/schema and WebGL lifecycle behavior. No API, auth, database, payment, CRM, appointment or infrastructure changes.


## Phase 32 — complete experience refinement
- Branch: `feat/complete-luxury-experience-upgrade`, based on the merged Phase 31 main.
- Added a shared responsive finishing layer to `src/app/globals.css`: content gutters, page rhythm, nav states, homepage hierarchy, service/gallery image behavior, service row mobile reflow, contact/journal/footer spacing, focus states and reduced-motion handling.
- Added `docs/REFERENCE_DESIGN_ANALYSIS.md`, `docs/COMPLETE_EXPERIENCE_UPGRADE.md` and `production/PHASE32_COMPLETE_EXPERIENCE_QA.md`.
- No backend, Supabase, database, API, auth, payment, CRM, booking, environment or deployment changes. No dependencies added.
- Browser QA, lint, typecheck, tests and build remain to be run in a local/CI environment before merge. Do not claim production-ready until verified.


## Repository tooling layout (16 December 2026)

- Keep repository-wide framework and project guidance in `AGENTS.md`.
- Keep shared specialist playbooks and task skills in `.agents/agents/` and `.agents/skills/`.
- Keep GitHub Copilot-specific instructions, specialist agents, task skills and CI in `.github/copilot-instructions.md`, `.github/agents/`, `.github/skills/` and `.github/workflows/` respectively.
- The 16 December 2026 repository audit found no Kiro `.kiro/`, Trae `.trae/`, Cursor `.cursor/`, Windsurf, VS Code `.vscode/` or JetBrains `.idea/` project configuration. No files were moved or deleted because no such editor-specific files existed. Do not create duplicate editor-owned copies of the shared guidance.


## Phase 38 — live service discovery and component ownership

- The live Services page is rendered by `ServiceExplorer` exported from `src/components/InteractiveSections.tsx`, imported by `src/app/[slug]/page.tsx`. Keep service-filter UX work in this implementation. The old `ServiceExplorer.tsx`, `ServiceExplorerClient.tsx` and `ServiceExplorerLoading.tsx` files were unreferenced and removed.
- The shared header is `src/components/SiteChrome.tsx`; do not create or reuse the retired `SiteHeader.tsx`. The active hero sculpture is `src/components/SalonHeroScene.tsx`; the unused `BeautyScene.tsx` was removed.
- Service category controls expose accessible names including result counts; only the concise result count is a live status region. The service list itself must not be a live region. A reset action appears for active filters, and no-result states remain available.
- The service enquiry fallback is `/contact`; when a verified number is configured, WhatsApp click-to-chat remains customer-initiated. Do not imply that the website schedules or confirms appointments.


## Phase 39 — shared navigation interaction contract

- `SiteChrome.tsx` marks a parent navigation route active when the current path is nested beneath it (for example, Journal on a journal detail page).
- At mobile/tablet widths, opening the navigation locks background page scrolling. Closing via Escape restores the previous overflow style and returns focus to the menu button. Desktop navigation does not lock scrolling.
- Regression coverage: `tests/unit/site-chrome.test.tsx` verifies nested active state, mobile scroll lock, Escape/focus restoration, and desktop non-locking.


## Search visibility production fix (17 December 2026)

- Owner-confirmed public Worker origin: `https://velvet-salon-spa.noa660219.workers.dev`. This is the default in `src/lib/seo.ts`; verified custom domains may override it with build-time `NEXT_PUBLIC_SITE_URL`.
- One Organization/BeautySalon identity node and a linked WebSite node form the homepage JSON-LD graph. No unverified logo, sameAs profile, phone, hours, price, duration, review or coordinate fields are fabricated.
- `robots.txt` always advertises the absolute `/sitemap.xml` URL; sitemap route URLs use the same origin helper.
- Daily GEO reports include the independent llms.txt HTTP result and schema-validation verdict/types next to the composite score.
- Production verification is incomplete until an authenticated Cloudflare Worker deployment ships these source changes and a new live audit confirms canonical, sitemap, JSON-LD and `/llms.txt` responses.


## AEO/GEO/SEO final polish (17 December 2026)

- Only `/`, `/about`, `/services` and `/contact` are intended indexable routes. `/gallery`, `/artists`, `/experience`, `/journal` and `/privacy` remain accessible but are `noindex,follow` and excluded from the XML sitemap until factual content is ready.
- Earlier Phase 40 notes described a unisex menu; this audience statement is superseded by the owner's 17 December correction to a ladies’ salon.
- `src/config/homepage-faq.ts` is the single source for visible homepage Q&A and homepage FAQPage JSON-LD.
- The global business graph declares Organization, LocalBusiness and BeautySalon as one entity; WebSite publisher references the same stable business `@id`.
- SEO audit checks the linked entity graph and FAQ schema. No unverified logo, social profile, hours, phone, geo, price, rating or review fields are added.
- GSC/Bing Webmaster verification and profile ownership remain owner-side tasks; automated GEO scores are not rankings or AI citations.

## Business identity correction — 17 December 2026

The owner clarified that Velvet Salon and Spa is a **ladies’ / women-focused hair and beauty salon**, not a unisex salon. This correction supersedes earlier unisex language in historic plans and project notes.

- Use `src/config/business.ts` as the canonical business source: audience Women, Beauty salon category, Seawoods address, daily listed hours 11:30 AM–8:00 PM and owner-provided Google Maps share link `https://share.google/KMmaQpsQDrFtdXTSc`.
- Current public service menu is Signature cut, Dimensional colour, Hair & scalp ritual, Bridal & occasion beauty and Personal consultation. Do not restore the older grooming/barber service.
- Frontend Supabase content mapping excludes unisex, men’s, male, gents, barbering, beard and grooming-only content. Preserve the corrected word-boundary regex.
- Keep page copy, SEO metadata, structured-data description, footer, `llms.txt`, AEO context and image direction consistent with the ladies salon identity.
- Do not invent public phone/email, staff identities, customer ratings/reviews, prices or service durations.
