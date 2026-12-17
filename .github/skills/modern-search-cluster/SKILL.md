---
name: modern-search-cluster
description: >-
  Orchestrates the five-system, 31-component Modern Search Cluster for Velvet Salon and Spa:
  SEO, AEO, GEO, AIO and SXO. Load whenever Copilot changes public content, routes, business facts,
  metadata, schema, crawlability, images, internal links, WhatsApp enquiry UX, performance, or when the user
  requests a search/AI visibility audit. Coordinates discoverability and selected AEO Toolkit skills.
---

# Modern Search Cluster

## Purpose

Apply the five-system, 31-component framework documented in `docs/MODERN_SEARCH_CLUSTER.md`. This is an internal engineering checklist, not a search-engine ranking formula.

## Mandatory workflow for relevant code changes

1. Read `src/config/business.ts`, `src/config/seo.ts`, `src/config/seo-routes.json`, `src/config/modern-search-cluster.json`, and relevant content/service data.
2. Identify affected routes and component IDs.
3. Read the project playbook(s) for every affected system: `references/seo.md`, `references/aeo.md`, `references/geo.md`, `references/aio.md`, and `references/sxo.md`. These concise guides capture project-specific rules, measurement boundaries and source links; they supplement rather than replace the specialist workflows.
4. Load the relevant specialist skills: discoverability for SEO; aeo-foundation, prompt-research and answer-engineering for AEO; ai-visibility-audit, entity-optimization, community-and-reviews, digital-pr, ai-visibility-tracking and content-freshness for GEO; ai-crawler-access, ai-retrievability and structured-data for AIO.
5. Make the smallest accurate changes supported by repository facts or supplied owner evidence.
6. Run `npm run seo:audit`, `npm run seo:check`, `npm run search:cluster`, relevant lint/build and browser checks.
7. Regenerate `docs/MODERN_SEARCH_CLUSTER_AUDIT.md` with the audit command.
8. Report evidence, changed components, failures, owner actions and unmeasured outcomes.

Do not run unrelated work on all 31 components for a small edit. Use impact-based checks, but run the full audit for broad search tasks or scheduled checks.

## Accuracy and safety

- Canonical business facts come from `src/config/business.ts`. Its Maps URL is an address-search URL, not a verified place pin.
- Do not invent telephone, email, opening hours, prices, service durations, staff, credentials, ratings, reviews, awards, coordinates, social links, customer counts, backlinks or external citations.
- Keep draft journal posts noindex and out of the sitemap until owner approval and actual publication.
- Do not generate thin location pages, keyword-stuffed passages, fake FAQs, fabricated reviews, fake Reddit/YouTube posts, or paid/bulk backlinks.
- Do not connect paid SEO APIs, analytics, tracking pixels or AI APIs without explicit approval.
- **Never automatically run** `.github/skills/ai-visibility-tracking/scripts/test_prompts.py`. It can call external model APIs when provider keys are present and may incur usage charges. It is excluded from CI. Use the manual prompt/evidence ledger by default; only run the script after explicit owner authorization and clear cost approval.
- Do not run online crawler/URL-fetch helper scripts automatically in CI. Use local/offline modes for routine checks; external probing requires an explicit request and scope.
- Search Console, Bing Webmaster Tools, Google Business Profile, external citation data and field Core Web Vitals require real account/data access. Mark them OWNER ACTION or NOT MEASURED until evidence is supplied.
- Keep the stylized GLB clearly identified as a concept, not actual salon staff, clients or premises.
- Preserve the WhatsApp-only enquiry flow, service content, media-rights disclosures and AESTHENIXtech footer behavior.

## Status rules

Use only `PASS`, `PARTIAL`, `FAIL`, `OWNER ACTION`, `NOT APPLICABLE`, or `NOT MEASURED`.

- PASS requires direct evidence for the specific check.
- PARTIAL means local foundations exist but coverage or external validation is incomplete.
- FAIL means a concrete technical defect has been observed.
- OWNER ACTION means business-owner account access, confirmed information or human outreach is required.
- NOT MEASURED means no direct observation/data exists.
- NOT APPLICABLE requires a reason.

Never convert owner actions or unmeasured external outcomes into PASS. An internal checklist tally is not a Google or AI ranking score.

## Reference guides

- Five systems and component map: `docs/MODERN_SEARCH_CLUSTER.md`
- SEO project playbook: `references/seo.md`
- AEO project playbook: `references/aeo.md`
- GEO project playbook: `references/geo.md`
- AIO project playbook: `references/aio.md`
- SXO guidance: `references/sxo.md`
- 31 component rubric: `references/31-point-checklist.md`
- Local facts: `docs/BRAND_ENTITY_FACTS.md`
- AI prompt set: `docs/AI_VISIBILITY_PROMPTS.csv`
- Owner actions: `docs/LOCAL_SEO_CHECKLIST.md`

## Commands

- `npm run search:cluster`: generate the status report.
- `npm run search:cluster:strict`: fail only on concrete FAIL states in required technical checks.
- `npm run seo:audit` / `npm run seo:check`: inspect rendered route SEO.

## Output

For each relevant task report affected systems/component IDs, changed files, checks actually run, evidence, failures, owner actions, not-measured outcomes and any missing production origin/business data.

Never claim search ranking, traffic lift, citations or recommendations without direct evidence.
