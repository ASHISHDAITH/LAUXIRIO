<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->


## Frontend skill pack for Velvet Salon & Spa

Before UI work, read:
- `.agents/skills/frontend-design/SKILL.md`
- `.agents/skills/web-design-guidelines/SKILL.md`
- `.agents/skills/design-engineering/SKILL.md`
- `.agents/skills/design-taste-frontend/SKILL.md`
- `.agents/skills/impeccable/SKILL.md`
- `.agents/skills/ui-ux-pro-max/SKILL.md`

For React/Next.js changes, also read `.agents/skills/react-best-practices/SKILL.md` and consult relevant sections of its `REFERENCE.md`, plus `.agents/skills/react-doctor/SKILL.md`. For GSAP work, read the relevant `gsap-react` and `gsap-scrolltrigger` skill.

For SEO/AEO/GEO tasks, read the relevant `seo-content`, `seo-schema`, `seo-local`, and `seo-geo` skills under `.agents/skills/`, plus `.agents/agents/seo-geo-reviewer.md`.

For screenshots, mobile checks and visual regression, use `.agents/agents/visual-qa-reviewer.md`.

### Strict scope boundary
Frontend only. Do not change backend, APIs, Supabase, databases, migrations, authentication, payments, CRM, infrastructure, environment variables or deployment configuration. Preserve existing integration contracts. Do not run upstream installers, scripts, hooks or paid integrations. Never invent salon facts, prices, opening hours, staff credentials, testimonials or facilities.


## Phase 30 homepage design references

Before changing the homepage or its visual assets, read:
- `docs/PHASE30_HOMEPAGE_REFERENCE_DECISIONS.md`
- `production/PHASE29_VISUAL_ASSET_DIRECTION.md`
- `vendor/haar-ui-reference/DESIGN.md`
- `vendor/haar-ui-reference/ADAPTATION.md`
- `.agents/agents/homepage-creative-director.md`
- `.agents/agents/visual-asset-steward.md`

The homepage uses a dark-luxury palette, an arch-framed editorial concept portrait, an original procedural 3D hair study, a useful service menu, the confirmed Seawoods address and the existing WhatsApp click-to-chat integration. Preserve visible disclosure for the two unverified AI concept assets. Never present them as real employees, clients, service results or premises.

For homepage art direction and provenance checks, also use:
- `.agents/agents/homepage-creative-director.md`
- `.agents/agents/visual-asset-steward.md`
- `.agents/agents/visual-qa-reviewer.md`

Do not describe the Phase 30 AI concept imagery as the salon's actual interior, staff, client work or results. Keep its `unverified-placeholder` status until owner approval and replacement/rights evidence are documented.


## Phase 31 homepage visual standard

Read `docs/PHASE31_HOMEPAGE_REDESIGN.md` before homepage changes. Maintain the new full-height editorial hero, image-led service menu, secondary 3D craft section, real Seawoods address and WhatsApp-only enquiry path. Keep all Pexels images `licensed-review-pending` and visibly disclosed as stock imagery. Do not imply stock subjects are Velvet staff/clients, stock salon interiors are the actual premises, or photos document services performed by Velvet. Do not invent artist bios, reviews, prices, durations or booking confirmations.


## UI & 3D Upgrade Rules

- Keep routes, content, disclosures, colour tokens and fonts (`Cormorant Garamond` and `DM Sans`).
- Never invent prices, hours, phone, email, staff or reviews.
- Host on Cloudflare Workers (`wrangler.jsonc`); no Vercel.
