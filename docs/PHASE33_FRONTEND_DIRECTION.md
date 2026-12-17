# Phase 33 — Frontend experience direction

> **Historical brief notice (17 December 2026):** This document records an earlier planning brief that described Velvet Salon and Spa as unisex. The owner has since clarified that the business is a ladies’ / women-focused hair and beauty salon, not a unisex salon. Current requirements are in `docs/BRAND_ENTITY_FACTS.md`, `src/config/business.ts` and `PROJECT_MEMORY.md`.


**Brand:** Velvet Salon and Spa, Seawoods, Navi Mumbai  
**Branch:** `feat/frontend-experience-refinement`  
**Date:** 16 December 2026

## Visual direction

Contemporary European editorial luxury for an inclusive Indian unisex salon. The site should read as a finished salon brand: a cinematic first screen, a practical service menu, and a contact path that stays honest when WhatsApp is not configured.

This phase uses the existing design system. It does not introduce a new palette, a third typeface, or a competing component kit.

## Palette and type

Unchanged tokens from `docs/SALON_DESIGN_SYSTEM.md` and `src/app/globals.css`:

- Obsidian `#11110f`, espresso `#211b17`, limestone `#ded4c6`, porcelain `#f4efe7`
- Antique bronze `#9c8061`, olive `#626456`, ash stone `#8c857c`
- Cormorant Garamond for display, DM Sans for interface and body

Bronze stays a material detail. The earlier champagne PDF palette is historical only.

## Composition

- Homepage hero: photograph on the right, type on the left, one readable headline, one primary action.
- Scrims protect type. They must not bury the face or the hair.
- Service introduction uses image-led cards, then a quieter list for the remaining services.
- The procedural hair sculpture stays a craft interlude, not the identity of the site.
- Inner pages keep one hero, then a reading column. About, experience, services, lookbook, artists, journal and contact each keep their existing job.
- Square corners and hairline rules remain the default. No new card shadows or gold gradients.

## Image art direction

- Prefer the existing licensed and disclosed media in `src/config/media.ts`.
- Do not describe stock or generated images as Velvet clients, staff, results, or the Seawoods premises.
- Ease the shared dark grade where it made portraits and interiors unreadable. Hover may still relax the grade.
- No new remote assets were added in this phase.

## Motion

- One hero entrance, short image zoom on hover, button press feedback, existing lightbox transitions.
- No new animation library, scroll-jacking, or continuous decoration.
- `prefers-reduced-motion` still removes those transitions.

## Responsive principles

- Mobile is a full composition: portrait first, type over a lighter upper frame and a darker lower frame so the headline stays readable.
- The fixed header must not cover the headline. Small screens use at least 16px of side padding.
- Filters stay tappable. Gallery columns drop from three to two, then stay readable at 320px.

## Contact

WhatsApp remains the enquiry channel when a verified number exists. When it does not, visible actions go to `/contact`. The enquiry composer keeps its unconfigured state. No phone number, email, hours, or booking confirmation is invented.

## References

Direction follows the in-repo benchmark notes and Phase 19–32 design documents: Salon64 for hospitality, ALKEMY for architectural composition, Sassoon for restraint, DESSANGE and Aldo Coppola for editorial imagery, Windle for a usable menu, Andrew Jose for specialist presentation, and the Indian premium references for inclusive service language. Layouts, copy, and assets from those sites were not copied. Live reference sites were not re-fetched during this implementation; the supplied research and the existing design system were the working sources.

## Unchanged

Backend, SEO, AEO, GEO, Cloudflare configuration, structured data, sitemap, robots, page titles, meta descriptions, canonical URLs, and business facts stay as they are.
