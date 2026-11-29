# Velvet Salon and Spa repository guidance

- Keep the existing Next.js App Router, React, TypeScript, Tailwind CSS and server/client boundaries. Read the installed Next.js documentation in `node_modules/next/dist/docs/` before framework changes.
- The public business name is `Velvet Salon and Spa`. Use the owner-confirmed address in `src/config/business.ts`; its Google Maps URL is an address search, not a verified place pin. Do not invent phone, email, hours, staff, prices, availability, client work or actual premises.
- Preserve the GitHub repository name, technical identifiers, existing routes, booking APIs and service IDs.
- The homepage campaign poster and optional video behavior are managed by `HeroCampaignMedia`. Keep its Pexels stock disclosure and pending-rights status accurate.
- The supplied salon concept is the local GLB at `public/models/salon-colour-session.glb`. Keep the model local, preserve materials, and treat its characters and setting as stylized concepts rather than Velvet Salon and Spa staff or premises.
- The GLB has no embedded animation clips or skeletal rig. Its forearm and brush geometry does not have animation-safe pivots; do not animate those meshes or imply realistic haircut motion.
- Keep WebGL isolated to a client-only component with loading/error handling, reduced-motion support, responsive DPR and an accessible text description outside the canvas.
- Update `docs/HERO_MEDIA.md`, `docs/IMPLEMENTATION_STATUS.md`, `docs/QUALITY_REPORT.md` and `PROJECT_MEMORY.md` when hero media behavior or verification changes. Never mark pending media rights approved without evidence.

## SEO workflow

- For any change to homepage/page content, routes, journal articles, service descriptions, business details, images/alt text, navigation, internal links, sitemap/robots, structured data, metadata, canonical URLs or social-sharing information, load and follow `.github/skills/discoverability/SKILL.md` without waiting for a separate SEO request.
- Identify every affected route and maintain its metadata in `src/config/seo.ts` using the existing business, service and article data. Keep route inventory in `src/config/seo-routes.json`; do not scrape rendered copy to invent metadata.
- Check unique useful titles/descriptions, configured absolute canonical URLs, Open Graph and Twitter cards, JSON-LD, one primary H1, image alt text, internal links, sitemap and robots directives as applicable.
- Keep `BeautySalon` JSON-LD tied to `src/config/business.ts`. Never invent a production origin, business facts, service prices, ratings, hours, coordinates, staff identities or social profiles. Preserve draft article `noindex` until owner approval.
- Run `npm run seo:audit` and `npm run seo:check` against the built local site, update the generated `docs/SEO_AUDIT.md`, then run lint and build. Resolve valid technical findings; report missing owner information separately.
- Never claim search ranking, traffic, Search Console data or AI-citation outcomes without direct evidence. Do not add a paid SEO service, external AI API or tracking request.

## Modern Search Cluster (SEO + AEO + GEO + AIO + SXO)

- For relevant page/content/route/service/business/media/metadata/schema/crawler/link/performance/booking-UX changes, load `.github/skills/modern-search-cluster/SKILL.md` and the appropriate specialist skill. Do not wait for a separate SEO request.
- Use `src/config/modern-search-cluster.json` as the 31-component register and run impact-based checks.
- Preserve the pinned upstream skill versions and their licence/attribution files.
- Run `npm run search:cluster` to generate the internal status report; `npm run search:cluster:strict` fails on concrete technical FAIL states.
- Do not mark external citations, rankings, reviews, backlinks, Google Business Profile or Search Console results PASS without evidence.
- Never automatically run `ai-visibility-tracking/scripts/test_prompts.py`; it can call paid provider APIs if keys are present. Keep it out of CI and obtain explicit cost approval before any use.
- Do not run external crawler/URL-probing scripts automatically. Local source checks are the default.
- Preserve the confirmed business facts, booking system, 3D concept disclosures, media rights states and “Made with care by AESTHENIXtech” footer.

- Keep the root `aeo-foundation.md` current whenever verified business facts, offering, audience hypotheses, positioning, prompt evidence or technical context changes. Reference `docs/BRAND_ENTITY_FACTS.md` and `src/config/business.ts`; never invent missing brand details.
