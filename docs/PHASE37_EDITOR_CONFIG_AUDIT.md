# Phase 37 — editor-specific repository hygiene audit

**Date:** 16 December 2026  
**Base:** `dbd5c527c4ea007c3a3f91bc0c542f4a5de5a278`  
**Scope:** Remove obsolete editor-specific project artefacts where present and preserve reusable project guidance.

## Audit result

The complete recursive `main` tree was checked for editor-specific files and directories. None of the following existed:

- Kiro: `.kiro/`
- Trae: `.trae/`
- Cursor: `.cursor/`
- Windsurf project configuration
- VS Code: `.vscode/`
- JetBrains: `.idea/`

The source search also found no Kiro IDE rules, Kiro steering files, Trae IDE rules or Cursor IDE project rules. The word `cursor` in CSS/HTML is a normal browser pointer property, not a Cursor IDE integration.

**No editor-specific files were deleted, and no path migration was necessary.** Deleting or moving unrelated files would have been unsafe.

## Canonical locations retained

| Content | Canonical path |
|---|---|
| Root project and Next.js instructions | `AGENTS.md` |
| Shared specialist agents | `.agents/agents/` |
| Shared engineering/design/SEO skills | `.agents/skills/` |
| GitHub Copilot instructions | `.github/copilot-instructions.md` |
| GitHub Copilot agents | `.github/agents/` |
| GitHub Copilot skills and provenance | `.github/skills/` |
| CI and quality workflows | `.github/workflows/` |

These are useful project-owned resources and remain in place. In particular, `AGENTS.md` contains Next.js version-specific instructions, and the two agent/skill roots serve different consumers rather than being disposable editor caches.

## Cleanup performed

- Added a canonical path map and future migration rule to `.agents/skills/README.md`.
- Added the same path map to `PROJECT_MEMORY.md`.
- Reworded the active Copilot quality-gate guidance so it no longer depends on TRAE-specific shell wording. The quality-gate exit-code and infrastructure reporting requirements remain intact.
- Updated the active Phase 32 release gate reference from Vercel preview inspection to Cloudflare preview and production URL inspection.
- Preserved old production reports and historical notes that mention TRAE or Vercel because they document the environment and hosting decisions at the time.

## Protected scope

No application source, package dependencies, lockfile, build settings, GitHub workflows, Cloudflare configuration, Supabase configuration, environment values, secrets, media, routes or production deployment settings changed.

## Validation

- Recursive Git tree inspection of `main`: no editor-specific directories or config paths found.
- Targeted source search: no Kiro/Trae/Cursor IDE rules or configuration files found.
- No path references needed rewriting because no such files existed.
- GitHub Actions will run the configured checks on the documentation change.
