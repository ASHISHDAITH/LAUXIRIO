# SEO

Use `.github/skills/discoverability/SKILL.md` for technical SEO findings, the upstream audit workflow and in-codebase fixes. This playbook records the Velvet Salon and Spa project's specific measurement boundaries.

The local audit measures rendered route status, metadata, canonical policy, headings, internal links, image alt attributes, structured data, sitemap and robots output. It does not measure search rankings, external link quality, hosting-layer redirect behavior or real-user Core Web Vitals.

Use verified service and route content. Keep canonical URLs absent until `NEXT_PUBLIC_SITE_URL` is verified. Do not add a guessed production host or host redirect. Hosting-platform canonicalization must not be duplicated in application redirects.

References:

- https://developers.google.com/search/docs/essentials
- https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
