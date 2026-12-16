# SEO, AEO and GEO automation

## Existing search foundations

The repository already contains the source-controlled SEO and modern-search checks:

- `src/config/seo-routes.json` is the public route inventory.
- `src/config/seo.ts` holds unique page metadata; journal metadata is derived from article data and draft status.
- `src/lib/seo.ts` builds canonical/social metadata and `BeautySalon` / `WebSite` JSON-LD from the verified business configuration.
- `src/app/robots.ts` and `src/app/sitemap.ts` generate crawl policy and sitemap output.
- `npm run seo:audit` and `npm run seo:check` inspect the local built site.
- `npm run search:cluster` and `npm run search:cluster:strict` assess the 31-component SEO/AEO/GEO/AIO/SXO register.
- The installed agent skills and `aeo-foundation.md` document content and entity boundaries.

Do not duplicate those systems or create a second competing metadata source.

## Production audit target

The owner-confirmed public Cloudflare Worker URL is:

`https://velvet-salon-spa.noa660219.workers.dev`

This is the read-only live crawl target. It is the current Worker hostname, not a custom domain. The fact that the Worker responds does not prove that build-time `NEXT_PUBLIC_SITE_URL` has been set correctly. Verify the absolute canonical URLs, Open Graph URLs and sitemap URLs in the live output before claiming that configuration is complete. If a custom domain replaces the Worker URL, update the live workflow and `public/llms.txt` together.

## Pinned GEO audit tool

The daily workflow installs `seomator-geo-audit==1.2.1` from the MIT-licensed upstream project [seo-skills/geo-audit-skill](https://github.com/seo-skills/geo-audit-skill). The upstream commit is pinned at `17fd0d29d41317c07e6d3b64daa99756ddcabc46`; provenance and the license information are recorded in `.github/skills/geo-search-audit/UPSTREAM.md`.

Local installation:

```bash
uv tool install seomator-geo-audit==1.2.1
geo --version
geo doctor
```

Run a live audit:

```bash
SITE_URL="https://velvet-salon-spa.noa660219.workers.dev"

geo audit "$SITE_URL" \
  --max-pages 30 --rate 1 --concurrency 2 --json \
  --out reports/search-visibility/geo-audit.json

geo llmstxt "$SITE_URL" --json \
  --out reports/search-visibility/llms-txt.json

geo validate "$SITE_URL" --json \
  --out reports/search-visibility/schema-validation.json

geo compare "$SITE_URL" --json
```

`geo compare` requires at least two comparable recorded audits in the same GEO history directory. The CLI refuses comparisons across incompatible scoring/data versions or category coverage; do not calculate deltas manually.

## Daily GitHub Actions workflow

`.github/workflows/search-visibility-daily.yml` runs every day at 07:47 Asia/Kolkata (02:17 UTC) and can also be started with `workflow_dispatch`.

The workflow:

1. Installs the exact pinned CLI release. It does not run an AI model or a paid SERP/assistant API.
2. Crawls up to 30 public pages with a maximum request rate of one request per second and respects robots.txt.
3. Audits technical crawler/indexability signals, content extractability/citability, structured data and platform signals.
4. Checks the public `llms.txt` file and homepage JSON-LD.
5. Stores GEO history in GitHub Actions cache for future comparisons.
6. Generates JSON and `DAILY-REPORT.md`, then uploads them as `daily-search-visibility-{run number}` for 90 days.

The job is read-only. It does not commit to the repository, edit public content, alter robots.txt, change Cloudflare settings, deploy or publish draft articles. It does not invoke optional assistant queries or provider prompt scripts.

## llms.txt

`public/llms.txt` is a curated navigation and business-context file, populated only from the verified business identity, address, current service catalogue and current public routes. It deliberately omits draft journal content and all unverified hours, phone/email, staff, prices, durations, ratings, reviews, awards and social profiles.

Treat llms.txt as an optional convention for providing concise context. It is not a Google ranking requirement, does not replace robots.txt or sitemap.xml, and cannot guarantee AI search visibility.

## Reading the GEO report

- Always report the score with its tier, evidence stamp and crawl coverage.
- A partial crawl remains partial. List failed URLs and reasons.
- A null signal means not measured, not zero.
- Separate critical search-crawler access from training-crawler policy. A deliberate training-crawler opt-out is not automatically a defect.
- A robots.txt allowance does not prove that the CDN/WAF accepts every crawler request.
- A technical crawl does not show that ChatGPT, Gemini, Claude, Perplexity, Google AI Overviews or Copilot actually cited or recommended the business.
- Do not claim rankings, clicks, impressions, field Core Web Vitals, backlinks, review status or AI citations without direct dated evidence.

## AI visibility observations

The prompt set in `docs/AI_VISIBILITY_PROMPTS.csv` is a hypothesis set, not measured search demand. Actual answer-engine visibility observations must record the date, engine/product mode, location context, exact prompt, answer and cited source URLs in `docs/AI_VISIBILITY_TRACKER.csv`.

Manual observations require no API key. Do not run `--assistants`, `ai-visibility-tracking/scripts/test_prompts.py`, private assistant UI automation or paid provider APIs in scheduled CI. Sampled answers are point-in-time observations, not stable rankings or a share-of-voice metric.

## Owner inputs still outstanding

The owner has not supplied verified public telephone/email, opening hours, service prices/durations, staff identities/qualifications, official social profile URLs, verified Google Maps Place ID/pin, reviews, press mentions, or account access for Google Business Profile, Search Console and Bing Webmaster Tools. Do not invent these details or mark their external status as PASS.

## Official guidance

- [Google: AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)
- [Google: optimizing for generative AI features in Search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [OpenAI: crawler documentation](https://developers.openai.com/api/docs/bots)
- [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a)

Google's current guidance is that established SEO fundamentals remain applicable to AI features in Search; there are no special schema or llms.txt requirements that guarantee inclusion. Focus on accurate, helpful, indexable content and sound technical delivery.
