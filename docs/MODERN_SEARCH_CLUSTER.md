# Modern Search Cluster

## Purpose

Velvet Salon and Spa uses a five-system, 31-component internal operating framework:

1. SEO — found on traditional search.
2. AEO — useful as a direct answer.
3. GEO — accurately cited or mentioned by generative answer engines.
4. AIO — accessible, readable and interpretable by AI systems.
5. SXO — the landing experience helps a visitor complete the intended task.

The infographic supplied by the owner is the organizing reference. This framework is an internal checklist, not an official Google metric, a proprietary ranking formula or a guarantee of search/AI placement.

## System map

| ID | System | Component | Primary evidence |
|---:|---|---|---|
| 01 | SEO | Technical health | Rendered route, HTTP, indexing, canonical, sitemap, robots and broken-resource audit |
| 02 | SEO | On-page basics | Unique metadata, headings, image alt, links and social tags |
| 03 | SEO | Topic coverage | Topic map tied to the actual service and editorial catalog |
| 04 | SEO | Clear brand facts | Owner-confirmed name/address in `src/config/business.ts` |
| 05 | SEO | Backlinks & mentions | Published, relevant third-party sources |
| 06 | SEO | Local SEO | NAP consistency, local schema, Maps/GBP and directory evidence |
| 07 | AEO | Featured snippets | Useful answer/list/table structure; actual appearance measured separately |
| 08 | AEO | Answer-first pages | Direct answers to real customer questions |
| 09 | AEO | Questions by persona & stage | Research-backed or explicitly hypothesized prompts |
| 10 | AEO | Voice answers | Conversational, concise and accurate answers |
| 11 | AEO | FAQ sections | Genuine customer questions and verified answers |
| 12 | AEO | People Also Ask | Live PAA/Search Console/customer-question evidence |
| 13 | GEO | AI citations | Captured answer-engine responses and source URLs |
| 14 | GEO | Trusted site mentions | Independent publications that actually mention the business |
| 15 | GEO | Reviews | Genuine customer reviews and verified platform presence |
| 16 | GEO | Reddit & YouTube | Authentic community participation and real videos |
| 17 | GEO | Same brand facts everywhere | Website source of truth and external profile reconciliation |
| 18 | GEO | Recommendation tracking | Dated, observed engine/prompt results |
| 19 | AIO | Crawler access | robots/CDN/WAF policy and live crawl checks |
| 20 | AIO | Text AI can read | Essential copy in server-rendered semantic HTML |
| 21 | AIO | Structured data | Valid JSON-LD matching visible confirmed facts |
| 22 | AIO | Google AI Overviews | Search fundamentals; appearance tracked as external evidence |
| 23 | AIO | Google AI Mode | Crawlable, useful content; appearance tracked separately |
| 24 | AIO | AI search analytics | Authorized AI referral/search data |
| 25 | SXO | Intent match | Search intent maps to the useful landing route |
| 26 | SXO | Fast mobile pages | Responsive checks plus lab/field performance evidence |
| 27 | SXO | Conversion | WhatsApp enquiry journey and truthful states |
| 28 | SXO | Scannable content | Clear hierarchy, short sections, lists and semantic structure |
| 29 | SXO | Proof near the button | Genuine reviews, credentials, owned media or verified facts |
| 30 | SXO | Return visits | Useful published aftercare/editorial and approved repeat journeys |
| 31 | SXO | Works for AI agents (AX) | Semantic links/forms, accessibility and safe public information |

The full machine-readable register is `src/config/modern-search-cluster.json`; the generated evidence report is `docs/MODERN_SEARCH_CLUSTER_AUDIT.md`.

## Installed skills

The original free MIT `k97/skills` discoverability skill remains at `.github/skills/discoverability/`.

Selected MIT-licensed Agent Skills from `jstanx/aeo-toolkit` are installed under `.github/skills/`, pinned at commit `d76492eb9eb8dee414f41bfdb2a8ac7e23d80437`. See `.github/skills/aeo-toolkit-UPSTREAM.md` and the accompanying MIT licence. Their original skill docs, required local references, scripts and templates are retained.

The master orchestrator is `.github/skills/modern-search-cluster/SKILL.md`. Copilot instructions require it for relevant route/content/business/media/metadata/crawler/schema/UX changes.

## How automation works

- Copilot Agent Skills guide relevant code and content work. They are not a background process and cannot independently change external profiles.
- `npm run seo:audit` and `npm run seo:check` inspect the built, server-rendered website and existing SEO contract.
- `npm run search:cluster` and `npm run search:cluster:strict` create an evidence-labelled 31-item repository assessment.
- GitHub Actions also runs mobile Lighthouse CI on the homepage, services, contact and booking routes. Two lab runs per route are stored as workflow artifacts; warning-level assertions provide an initial baseline, not a production performance guarantee.
- `.github/workflows/seo-check.yml` continues to run code/build/SEO checks on relevant pull requests, pushes to `main`, weekly schedule and manual dispatch.
- `.github/workflows/search-visibility-daily.yml` runs a read-only public GEO/AEO/SEO crawl daily against the Cloudflare Worker, preserves audit history in Actions cache, and uploads evidence for 90 days. It uses no provider API keys and does not change production.
- `public/llms.txt` is a curated context/navigation file based only on owner-confirmed business facts. It is optional and does not provide a Google ranking shortcut.

## Status meanings

- **PASS:** directly checked and supported by current evidence.
- **PARTIAL:** some local foundation exists, but external proof or fuller validation is incomplete.
- **FAIL:** concrete defect observed.
- **OWNER ACTION:** requires business/account owner access, confirmed information, real media, reviews or human outreach.
- **NOT APPLICABLE:** not relevant, with reason.
- **NOT MEASURED:** no direct observation/data exists.

Do not count PARTIAL, OWNER ACTION or NOT MEASURED as a PASS. Any optional internal tally is a project checklist only, never a Google/AI score.

## Important facts and limits

- Business identity/address are centralized in `src/config/business.ts`. The Maps link is an address-search URL, not a confirmed business-place pin.
- Current public Worker origin for live crawling: `https://velvet-salon-spa.noa660219.workers.dev`. Whether build-time `NEXT_PUBLIC_SITE_URL` has populated live canonical/social/sitemap URLs is checked from production output; do not infer that it is configured merely because the Worker responds.
- Lighthouse CI uses a local production build and mobile simulation. Its lab reports do not replace field Core Web Vitals/CrUX, especially real-user INP.
- Journal pieces are draft previews and stay noindex/out of the sitemap until owner approval and actual publication.
- No Google Business Profile, Search Console, Bing Webmaster Tools or analytics account has been connected.
- No verified third-party reviews, AI citations, external mentions, backlink dataset or AI recommendation baseline is in the repository.
- The 3D salon scene is a stylized, code-generated concept (not photography). All public placements are original, project-owned artwork; client-supplied photography, staff portraits and hero video remain pending owner supply and rights review.
- Do not invent phone/email/hours/prices/staff/reviews/awards/coordinates/social accounts or claims about search visibility.

## Official guidance

- Google SEO Starter Guide: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- Google AI features: https://developers.google.com/search/docs/appearance/ai-features
- Google AI optimization guidance: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- Google local business structured data: https://developers.google.com/search/docs/appearance/structured-data/local-business
- Google review policies: https://support.google.com/business/answer/7400114
- Core Web Vitals: https://developers.google.com/search/docs/appearance/core-web-vitals
- OpenAI crawlers: https://developers.openai.com/api/docs/bots
- Bing Webmaster Guidelines: https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a

## AEO brand context

`aeo-foundation.md` is the root context file required by the installed AEO Foundation skill. It links the canonical business facts and service configuration, records hypotheses separately from observed demand, and keeps competitors, authority assets and AI-visibility baseline explicitly unverified until real evidence exists.