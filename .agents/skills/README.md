# LAUXIRIO Agent Skill Pack

Curated, attribution-preserving agent guidance for the Velvet Salon & Spa frontend.

## Included skill families

| Skill | Purpose | Upstream |
|---|---|---|
| frontend-design | Distinctive art direction and high-fidelity UI | https://github.com/anthropics/skills |
| web-design-guidelines | Accessibility, interaction and UI review | https://github.com/vercel-labs/agent-skills |
| react-best-practices | React / Next.js performance patterns | https://github.com/vercel-labs/agent-skills |
| design-engineering | Interaction polish and motion judgement | https://github.com/emilkowalski/skills |
| design-taste-frontend | Art direction and anti-template review | https://github.com/Leonxlnx/taste-skill |
| impeccable | Interface critique and refinement | https://github.com/pbakaus/impeccable |
| ui-ux-pro-max | UI patterns and design systems | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill |
| gsap-react / gsap-scrolltrigger | GSAP integration and scroll motion | https://github.com/greensock/gsap-skills |
| react-doctor | React quality and design diagnostics | https://github.com/millionco/react-doctor |
| seo-geo | AI answer and generative search readiness | https://github.com/AgriciDaniel/claude-seo |
| seo-local | Local business search relevance and consistency | https://github.com/AgriciDaniel/claude-seo |
| seo-schema | Structured data guidance | https://github.com/AgriciDaniel/claude-seo |
| seo-content | Useful, citable content and E-E-A-T review | https://github.com/AgriciDaniel/claude-seo |

## Agent playbooks

- `../agents/seo-geo-reviewer.md`
- `../agents/visual-qa-reviewer.md`
- `../agents/homepage-creative-director.md`
- `../agents/visual-asset-steward.md`

## Scope restriction

This pack is included for frontend-only work. Do not run upstream installers or scripts. Do not install browser binaries, Python packages, MCP servers, extensions or third-party services as part of this import.

Allowed:
- UI/UX design and implementation.
- React / Next.js frontend quality.
- Accessibility and responsive QA.
- Metadata, semantic content and JSON-LD in existing frontend code.
- Local SEO, AEO and GEO content/readability audits.

Not allowed:
- Backend/API/database/auth/payment/CRM work.
- Supabase project/schema/migration changes.
- Server infrastructure or deployment configuration changes.
- New paid subscriptions or metered SEO services.
- Invented business details, prices, reviews, opening hours, staff credentials or service claims.

Use each `SKILL.md` as task-specific guidance. Consult reference files when needed. Some upstream skills refer to external scripts/assets not vendored here; treat those as guidance only unless separately reviewed and installed. Upstream installers, executable scripts, hooks and extensions are deliberately excluded.


## UI reference repository

- `vendor/haar-ui-reference/DESIGN.md` — selected MIT design contract from `letsopencals/template-haar`.
- `vendor/haar-ui-reference/LICENSE` — original MIT license.
- `vendor/haar-ui-reference/ADAPTATION.md` — project-specific notes for using HAAR's arch and editorial UI ideas without importing its backend or booking dependencies.

This is a UI-only reference import, not a full HAAR template clone.
