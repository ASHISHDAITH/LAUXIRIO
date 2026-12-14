# HAAR UI reference adaptation for LAUXIRIO

Source repository: https://github.com/letsopencals/template-haar  
Source file: `DESIGN.md`  
License: MIT, retained in this folder.

## What is adopted
- The arched image frame as a signature portrait shape.
- Editorial section numbering and plate captions.
- Serif display typography paired with a clear sans-serif UI face.
- Thin brass/champagne hairlines instead of decorative fills.
- Square, quiet controls and restrained hover states.
- A single restrained marquee/strip at most.
- Motion that respects reduced-motion preferences and never hides SSR content.

## What is adapted
HAAR's own contract uses a cream-paper / charcoal / burnt-orange palette. The supplied Velvet dark-luxury brief asks for deep obsidian, graphite, warm ivory, muted champagne and stone. LAUXIRIO therefore uses a dark foundation, warm ivory text and restrained champagne rules. It does not copy HAAR's brand identity.

## What is not imported
The source PDF identifies HAAR's existing Opencals API key dependency for its booking system. LAUXIRIO remains frontend-only for this task and keeps its WhatsApp click-to-chat enquiry contract. No HAAR booking API, checkout, customer accounts, payment code, authentication, database or server integration is copied or configured.

## Project boundaries
- Use the existing Next.js 16 / React 19 / TypeScript architecture and dependencies.
- Reuse the existing `HeroScene` / `SalonHeroScene` component for the procedural 3D hair sculpture; do not add a second WebGL runtime.
- Keep SEO metadata, structured data and public business facts grounded in the existing source of truth.
- Do not invent opening hours, phone, team identities, testimonials, prices, facilities or salon-specific facts.
- The two Phase 30 images are temporary AI-generated concepts and remain `unverified-placeholder` in the asset catalog.
