# Phase 33.2 — Services & Menu Experience

> **Historical brief notice (17 December 2026):** This document records an earlier planning brief that described Velvet Salon and Spa as unisex. The owner has since clarified that the business is a ladies’ / women-focused hair and beauty salon, not a unisex salon. Current requirements are in `docs/BRAND_ENTITY_FACTS.md`, `src/config/business.ts` and `PROJECT_MEMORY.md`.


## Overview

Refinement of the `/services` route (`src/app/[slug]/page.tsx`, `src/components/ServiceExplorerClient.tsx`, and `src/app/globals.css`) to pair luxury editorial presentation with clear, accessible service discovery.

## Original Service-Page Weaknesses

- Filter buttons lacked explicit screen-reader labels combining category name and service count.
- No live status summary or quick reset control appeared when filtering services.
- Service row enquiry links pointed to the retired `/booking` redirect rather than `/contact`.
- Narrow mobile viewports risked horizontal pressure on `.service-tabs button` without `min-width: 0`.

## Page Architecture & Design Decisions

- **Services Hero**: Uses `InnerHero` with `media.hero.campaignPortrait`, unisex hair, beauty & grooming positioning, supporting consultation copy, and a direct `#service-menu` anchor CTA.
- **Category Navigation**: Accessible `role="group"` filter grid with `aria-pressed`, `aria-label` (`<category> (<count> service/services)`), and a live `.service-menu-status` bar (`aria-live="polite"`) with a `Show all services` reset button when filtered.
- **Enquiry Path**: Service rows link directly to `/contact` (`Enquire about <service.title>`), preserving the WhatsApp-only enquiry model with no invented prices or durations.
- **Tokens**: Reuses existing semantic CSS tokens (`--text-muted`, `--accent-ink`, `--text`, `--espresso`, `--ivory`); no new palette or font tokens were introduced.

## Validation Results

- `npm run lint`: PASS (0 errors, 8 existing warnings)
- `npm run typecheck`: PASS (0 errors)
- `npm run test`: PASS (5 test files, 28/28 tests)
- `npm run build`: PASS (19 static pages generated)

## Remaining Business Dependencies

- Verified WhatsApp number (`WHATSAPP_NUMBER` or Supabase `site_settings.whatsapp_number`).
- Owner-approved service photography to replace illustrative stock/placeholder imagery.
- Confirmed service pricing, durations, and opening hours.
