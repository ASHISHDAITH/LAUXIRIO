# Project memory

- The public business name is Velvet Salon and Spa. Preserve the existing repository identity and Next.js 16 App Router; do not replace the project with a starter template.
- Use server components by default; isolate only the 3D scene, booking, nav, gallery and filters as client UI.
- The owner-confirmed address is centralized in `src/config/business.ts`; its Google Maps URL is an address search, not a verified place pin. Never invent phone, email, opening hours, staff, prices, domain or live slots.
- The booking workflow requires PostgreSQL plus `SALON_LOCATIONS_JSON`, `SALON_STYLISTS_JSON`, `SALON_WEEKLY_AVAILABILITY_JSON`, and `SALON_SERVICE_DURATION_MINUTES_JSON`. Apply `docs/database.sql` with `npm run db:migrate`.
- `/admin` needs a strong `ADMIN_API_TOKEN`; optional salon email requires Resend configuration.
- Fourteen Pexels images have recorded platform-license/source details but remain `licensed-review-pending` because separate model/property releases and other third-party permissions are not verified; eight placements remain unverified placeholders. No stock may be presented as Velvet Salon and Spa staff, clients, results, campaign work or actual premises. Refer to `ASSET_REGISTER.md` for source pages, crop notes and rejected candidates.
- Image sources and metadata belong in `src/config/media.ts`; page service/editorial content belongs in `src/config/content.ts`. Keep placeholder disclosures until assets are licensed/approved.
- Media records use `approved-owned`, `approved-licensed`, `licensed-review-pending` or `unverified-placeholder`; never mark an asset approved without supporting rights evidence. Run `npm run audit:media` after media changes and keep `ASSET_REGISTER.md`, `docs/MEDIA_AUDIT.md` and the shot list aligned.
- No Velvet Salon and Spa-owned campaign media, staff portraits, client results, actual studio photography or hero video currently exists. The three artist portraits and two actual-studio images remain owner-provided requirements; three lookbook placeholders remain unverified. Do not enable the optional hero video or purchase assets/subscriptions until the owner provides/approves the files and rights.
- Keep generic artist roles only until identities and biographies are confirmed; journal drafts must not imply publication dates or expert credentials.
- Service UI must continue using the six IDs in `src/lib/booking-config.ts`; do not change booking/backend behavior without a separate request.
- New public route prefixes must be allowed explicitly by `src/proxy.ts`; `/journal/*` is enabled for generated article previews.
- The homepage retains the Pexels campaign poster/video fallback and uses the local `public/models/salon-colour-session.glb` as a stylized concept, not actual Velvet Salon and Spa staff, customers, premises or photography. The model has no rig or animation clips; do not animate its origin-pivot forearm/brush meshes.
- Keep the salon GLB local and routed through `src/proxy.ts`. Preserve reduced-motion, offscreen render suspension, responsive DPR, accessible scene description, and booking/menu actions before the scene on mobile.
- Read `AGENTS.md` and the installed Next.js docs before framework/API changes.
- Keep quality claims aligned with actual lint/build/browser/database test evidence in `docs/QUALITY_REPORT.md`.
- For relevant content, route, media, navigation, metadata, structured-data, sitemap or robots changes, load `.github/skills/discoverability/SKILL.md`, update `src/config/seo.ts` from real shared content, run both SEO audits and lint/build, and refresh `docs/SEO_AUDIT.md`. Do not invent a production origin or index unapproved journal drafts.
- The SEO route inventory is `src/config/seo-routes.json`; `NEXT_PUBLIC_SITE_URL` is still unconfigured. Search Console/Analytics and external search performance have not been accessed.
- The shared footer includes the owner-requested “Made with care by AESTHENIXtech” link; preserve its exact visible wording and destination.

- The 31-component Modern Search Cluster register is `src/config/modern-search-cluster.json`; the master Copilot skill is `.github/skills/modern-search-cluster/SKILL.md`.
- Selected AEO/GEO/AIO specialist skills are pinned to `jstanx/aeo-toolkit` commit `d76492eb9eb8dee414f41bfdb2a8ac7e23d80437` under the MIT licence; see `.github/skills/aeo-toolkit-UPSTREAM.md` and preserve attribution.
- `npm run search:cluster` generates the internal 31-item status report; `npm run search:cluster:strict` fails on concrete technical FAIL items. External SEO/AI visibility, reviews, backlinks and field data require independent evidence.
- Weekly GitHub Actions reports are uploaded as workflow artifacts; no report is automatically committed to main.