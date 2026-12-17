# Reference design analysis — Velvet Salon and Spa

> **Historical brief notice (17 December 2026):** This document records an earlier planning brief that described Velvet Salon and Spa as unisex. The owner has since clarified that the business is a ladies’ / women-focused hair and beauty salon, not a unisex salon. Current requirements are in `docs/BRAND_ENTITY_FACTS.md`, `src/config/business.ts` and `PROJECT_MEMORY.md`.


## Source basis

This document synthesizes the supplied *World-Class Luxury Unisex Salon Website* master prompt, *Dark Luxury / Immersive 3D Salon* brief, and *Global Top 50 Luxury Salon Website Benchmark*, alongside the repository's Phase 30 and Phase 31 decisions.

The benchmark is an editorial shortlist, not a measured ranking or proof of exhaustive technical audits. Competitor references are used for transferable principles only. No competitor assets, copy, logos or proprietary layouts are reproduced.

## Strategic priorities

The benchmark scoring model places the strongest weight on creative direction and identity (25 points), photography/video (20), service-menu clarity (15), booking/conversion (15), mobile navigation (10), trust/editorial depth (10), and accessibility/performance (5). These are prioritisation weights, not quality scores for this repository.

The cross-site principles carried forward are:
1. Make the visual signature recognisable.
2. Lead with authentic or clearly disclosed visual material.
3. Make the service menu useful and easy to scan.
4. Make the enquiry path direct.
5. Introduce artists only with verified identities and credentials.
6. Treat mobile as a primary experience.
7. Make unisex/inclusive service discovery clear.
8. Support the premium promise with verifiable evidence.

## Reference-derived design translation

| Reference signal | Velvet implementation principle |
|---|---|
| Salon64 immersive storytelling | A distinct hero and strong spatial hierarchy, without copying its layout |
| ALKEMY architectural identity | Confident geometry, clean alignment and restrained surface changes |
| Sassoon precision | Clear service language and disciplined typography |
| DESSANGE editorial campaigns | Image-led section composition and consistent art direction |
| Aldo Coppola fashion-led craft | Hair and craft remain the subject, not generic luxury decoration |
| Windle London expertise | Practical service descriptions and useful consultation context |
| Andrew Jose editorial depth | Journal and specialist content with no fabricated credentials |
| Mi Amor unisex clarity | Gender-neutral service discovery and direct language |
| LePosh contemporary premium positioning | Local Indian salon context with an international visual standard |

## Current design system

- Obsidian / espresso / limestone / porcelain / antique bronze / muted olive.
- Cormorant Garamond display and DM Sans interface typography.
- Editorial image framing, hairline rules and restrained square controls.
- The procedural hair sculpture remains a supporting craft interlude, not a substitute for service imagery.
- Shared spacing, content-width, interaction and motion tokens are documented in the global stylesheet.

## Truth and asset provenance

The public site must not imply that generated artwork or stock placeholders are actual staff, clients, service outcomes or salon premises. No prices, opening hours, phone numbers, staff identities, ratings or booking confirmations may be invented. The WhatsApp click-to-chat enquiry remains the only conversion path.

## Phase 32 implementation

The shared finishing layer in `src/app/globals.css` improves responsive gutters, typography rhythm, navigation states, service/gallery image interactions, contact/footer spacing, touch targets and reduced-motion behavior. It deliberately leaves business data, Supabase, APIs, database, authentication, payments and deployment configuration untouched.

## Remaining evidence required

- Owner-approved salon interior and team photography with rights/consent evidence.
- Verified artist names and biographies, if the owner wants named profiles.
- Verified prices, durations, hours and contact channels, if these are to be published.
- Browser screenshots and test outputs from a runnable environment before production approval.
