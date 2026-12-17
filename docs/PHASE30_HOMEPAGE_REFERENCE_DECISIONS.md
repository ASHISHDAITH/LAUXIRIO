# Phase 30 — Homepage rebuild reference decisions

> **Historical brief notice (17 December 2026):** This document records an earlier planning brief that described Velvet Salon and Spa as unisex. The owner has since clarified that the business is a ladies’ / women-focused hair and beauty salon, not a unisex salon. Current requirements are in `docs/BRAND_ENTITY_FACTS.md`, `src/config/business.ts` and `PROJECT_MEMORY.md`.


## Scope

This phase rebuilds the public homepage UI only. It preserves the current Next.js 16 / React 19 architecture, the existing Supabase read-only content reader, the existing public WhatsApp click-to-chat component, SEO metadata/schema and shared navigation/footer. No database, API, auth, payment, CRM, appointment or deployment configuration work is included.

## Source documents used

### 1. World-Class Luxury Unisex Salon master prompt

The 10-page prompt asks for original creative direction after studying the 50 references; a service menu, lookbook, artist profiles, studio, booking/contact and journal architecture; premium image/video art direction; and responsive/accessibility/performance QA. This branch uses its emphasis on a distinctive brand signature, original visuals, useful service discovery and careful mobile layouts. The prompt's real booking journey is not implemented because the existing product scope is WhatsApp click-to-chat only and no booking backend is authorised.

### 2. Dark luxury, immersive 3D salon brief

The 11-page brief recommends the MIT-licensed HAAR salon template as a visual starting point, with the warning that its existing booking system requires an Opencals API key. It also calls for a dark luxury palette, cinematic photography, controlled 3D, responsive fallbacks, reduced motion and an asset provenance register.

The HAAR UI contract and MIT license are retained in `vendor/haar-ui-reference/`. Only its design language is used: arch-framed portrait, section plate captions, numbered hierarchy, hairline rules, square controls, elegant display type and restrained motion. HAAR's booking, checkout, customer accounts, payment, auth and API code are not imported.

### 3. Global Top 50 Luxury Salon Website Benchmark

The 9-page benchmark is dated 24 November 2026 and describes its ranking as an editorial desk-research shortlist, not instrumented performance data or proof that all 50 sites were exhaustively crawled. Its page 2 scoring rubric prioritises creative direction/identity, original photography/video, useful service menus, booking/conversion, mobile navigation, trust/editorial depth and accessibility/performance. Its page 8 cross-site findings emphasise:
1. Make the visual signature unmistakable.
2. Lead with original work.
3. Make the menu useful.
4. Build an effortless booking path.
5. Introduce the artists.
6. Treat mobile as the primary experience.
7. Make inclusive service design explicit.
8. Prove the luxury promise with real evidence.

This branch applies the design and navigation principles while preserving the existing WhatsApp-only enquiry path. Real staff and finished-work proof remain absent until the owner supplies them.

## Homepage design decisions

- Palette: obsidian `#0a0a09`, graphite `#161513`, warm ivory `#eee8de`, muted champagne `#b79a72`, stone text.
- Typography: existing Cormorant Garamond display + DM Sans UI.
- Signature shape: arch-framed portrait with offset hairline outline, adapted from HAAR.
- Hero: clear unisex salon proposition, Seawoods location, primary WhatsApp enquiry (only when configured), service discovery.
- Service menu: six existing services from `getSiteContent()`, using the existing public content source and current copy. No invented price or duration.
- 3D craft: existing procedural hair-sculpture component is retained as a secondary experience panel.
- Studio concept: AI-generated concept visual is visibly identified as not the actual Velvet premises.
- Location: uses the existing formatted address and accurately describes the Maps link as an address search, not a verified Place pin.
- AEO: direct answers to verified location, enquiry and service-pricing questions are included in visible HTML.
- SEO/GEO: existing page metadata and BeautySalon JSON-LD remain tied to the central business config. No unverified hours, telephone, coordinates, ratings or social links are added.

## Visual asset provenance and limitations

Two generated assets were added under `public/media/campaign/`:
- `hero-model.webp` — AI-generated editorial portrait concept; not actual salon staff or client work.
- `interior-concept.webp` — AI-generated salon interior concept; not the actual premises.

Both are recorded in `src/config/media.ts` as `unverified-placeholder` and disclosed on the homepage. This is intentional. The image audit must not be weakened or marked READY while these remain placeholders. Owner-approved salon photography is still required for a factual portfolio and actual-premises presentation.

## Reference research note

The Top 50 benchmark identifies Salon64, ALKEMY, Sassoon, DESSANGE, Aldo Coppola, Windle London, Andrew Jose and Haug London among its highest-ranked references. The branch uses the benchmark's design principles rather than copying any one brand. The benchmark itself cautions that its ranking is comparative desk research, not a measured test.

## Acceptance checks

- Next.js lint, typecheck and production build.
- Modern search strict audit.
- Existing unit/integration tests where available.
- Responsive/keyboard/reduced-motion review.
- Asset audit, with two concept placeholders explicitly retained as NOT READY.
- Preview deployment from this feature branch.
