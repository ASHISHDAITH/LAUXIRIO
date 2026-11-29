# AIO

Keep important facts in server-rendered semantic HTML outside canvas/WebGL and client-only interactions. Validate JSON-LD against visible content and the central business configuration. Inspect each crawler's documented purpose before changing access rules; the repository cannot establish CDN/WAF behavior or prove that a crawler can fetch the production site.

Do not add `llms.txt` or AI-specific schema as a requirement for Google AI features. Google's published guidance says existing SEO best practices remain relevant and there are no additional technical requirements to appear in AI Overviews or AI Mode.

The current `src/app/robots.ts` defines a wildcard rule allowing `/` and disallowing `/api/`. Re-check that file before each crawler-policy decision. This source-level rule does not establish CDN/WAF behavior, verify bot identity, or prove live fetch access.

Search/retrieval and training access are separate policy questions. Obtain an owner decision before changing crawler rules; do not assume that allowing one bot grants access to all others.

References:

- https://developers.google.com/search/docs/appearance/ai-features
- https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- https://developers.openai.com/api/docs/bots
- https://developers.google.com/crawling/docs/google-extended
- https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers
- https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a
