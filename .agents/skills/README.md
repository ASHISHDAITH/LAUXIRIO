# LAUXIRIO Agent Skill Pack

Curated, attribution-preserving agent guidance for the Velvet Salon & Spa frontend.

## Repository instruction and tooling layout

This project keeps agent guidance in shared, repository-owned locations rather than storing editor-specific copies:

| Path | Purpose | Keep / update when |
|---|---|---|
| `AGENTS.md` | Root project guidance and generated Next.js agent rules | Framework-wide or repository-wide conventions change |
| `.agents/agents/` | Provider-neutral specialist playbooks | A reusable project role or review procedure changes |
| `.agents/skills/` | Provider-neutral task skills used during implementation | A reusable design, engineering or SEO skill changes |
| `.github/copilot-instructions.md` | GitHub Copilot repository instructions | GitHub Copilot needs current repository-specific constraints |
| `.github/agents/` | GitHub Copilot specialist agents | A Copilot agent role changes |
| `.github/skills/` | GitHub Copilot task skills, references and provenance | A Copilot skill or its upstream provenance changes |
| `.github/workflows/` | GitHub Actions quality checks | CI verification changes |

Do not create parallel copies under editor-specific paths. No Kiro `.kiro/`, Trae `.trae/`, Cursor `.cursor/`, Windsurf, VS Code `.vscode/` or JetBrains `.idea/` project configuration was present in the audited `main` tree on 16 December 2026. No useful file needed to be moved. If an editor-specific folder is introduced later, review each file individually: migrate generally useful guidance into the paths above, update every reference, then remove only the redundant editor-specific copy.

Historical production reports may name the tool or shell that was used at that time. Keep those records for audit traceability; do not treat them as active editor integrations.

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


## Search visibility

| Skill | Purpose | Upstream |
|---|---|---|
| geo-search-audit | Deterministic live crawl, AEO/GEO readiness, crawler-policy interpretation and historical comparison | https://github.com/seo-skills/geo-audit-skill (MIT CLI, v1.2.1 pinned) |

- Local operating instructions: `geo-search-audit/SKILL.md`.
- Daily specialist agent: `../agents/daily-search-visibility-auditor.md`.
- Daily GitHub Actions evidence: `reports/search-visibility/` artifact, produced by `.github/workflows/search-visibility-daily.yml`.
- The scheduled workflow uses no AI-provider keys and never calls paid assistant APIs.
