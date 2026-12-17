# Phase 31 — Premium homepage redesign

> **Historical brief notice (17 December 2026):** This document records an earlier planning brief that described Velvet Salon and Spa as unisex. The owner has since clarified that the business is a ladies’ / women-focused hair and beauty salon, not a unisex salon. Current requirements are in `docs/BRAND_ENTITY_FACTS.md`, `src/config/business.ts` and `PROJECT_MEMORY.md`.


**Repository:** LAUXIRIO / Velvet Salon and Spa  
**Date:** 14 December 2026  
**Scope:** Homepage frontend, visual media presentation and asset documentation only.

## Sources used

- *World-Class Luxury Unisex Salon master prompt*: pages 1–4 call for an original luxury identity, comparative study of 50 references, fashion-editorial photography, architectural direction, strong typography and deliberate composition. Pages 7–9 set photo/video standards, responsive image requirements and quality checks.
- *Dark luxury / immersive 3D salon reference*: recommends a dark luxury palette, controlled 3D, cinematic media and HAAR as a UI reference, while noting that HAAR's existing booking depends on Opencals. No HAAR backend or booking code is part of this phase.
- *Global Top 50 Luxury Salon Website Benchmark*: page 2 assigns 25 points to creative direction, 20 to photography/video, 15 to service-menu clarity, 15 to booking/conversion, 10 to mobile navigation, 10 to trust/editorial depth and 5 to accessibility/performance. Page 8 says to make the visual signature unmistakable, lead with original work, make the menu useful, make the booking path effortless, introduce artists, treat mobile as primary, make inclusivity explicit and prove the luxury promise.
- The supplied 14 December screen recording: the earlier homepage used a mostly empty arch-led hero and abstract line-art in sections where the visitor needs to understand hair services and the salon atmosphere.

## Implementation

- Recompose the hero as a full-height editorial portrait with a clear unisex salon proposition, Seawoods location, WhatsApp enquiry and service-menu actions.
- Replace abstract service rows with four image-led cards that use the existing service records; retain the remaining service records as distinct additional links.
- Keep the procedural hair sculpture as a supporting craft interlude rather than the whole visual identity.
- Use an interior image as an illustrative studio-atmosphere reference and label it as not the actual premises.
- Keep the warm stone location section as the visual counterpoint to obsidian, graphite, ivory and muted champagne.
- Keep desktop, tablet and mobile layouts explicit, and preserve reduced-motion behavior.

## Media and rights

The six Pexels images are free-use stock placeholders sourced from Pexels and hosted by its CDN. They are recorded as `licensed-review-pending` because separate model/property releases and endorsement implications have not been independently reviewed. Visible disclosures make clear that the people are not Velvet staff/clients, the service images are not Velvet results, and the interior is not the Seawoods premises. Do not change these statuses without evidence and owner review.

## Preserved product scope

- The existing content source and all service IDs.
- Verified business address and Maps address-search behavior.
- WhatsApp click-to-chat, with no fake appointment confirmation.
- Existing read-only Supabase content integration.
- Existing SEO metadata, structured data, sitemap and robots setup.
- Existing procedural 3D scene and its mobile/reduced-motion lifecycle.
- No API, auth, payment, database, CRM, booking backend, environment-variable or infrastructure changes.

## Validation

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run search:cluster:strict`, `npm run audit:media`, `npm run quality` and `npm run build`. The media audit must keep the six Pexels images review-pending until release/owner checks are complete.
