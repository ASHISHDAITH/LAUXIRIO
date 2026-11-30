# Search performance setup

External search data is not currently connected.

## Mobile Lighthouse lab checks

GitHub Actions runs Lighthouse CI against the built Next.js production server on these routes:

- `/`
- `/services`
- `/contact`
- `/booking`

The run uses mobile emulation at 390×844, simulated network/CPU throttling and two runs per route. JSON and HTML reports are written to the workflow artifact `mobile-lighthouse-{run number}` for 14 days. The upload target is the local filesystem first; the workflow does not send reports to Lighthouse's public temporary storage.

At viewport widths up to 820 CSS pixels, the homepage keeps the static concept surface and does not mount the Three.js hero scene. Wider viewports retain the interactive 3D scene. This keeps the desktop-only 3D runtime out of the measured mobile experience.

Initial performance, accessibility, best-practices, SEO, LCP, CLS and TBT assertions are warning-level. These are baseline signals, not release gates. Tighten them only after reviewing repeated runs and accounting for lab variability.

To run the same configuration locally after dependencies are installed and the production build exists:

```bash
npx --yes @lhci/cli@0.16.1 autorun
```

Lighthouse lab data is not CrUX or field Core Web Vitals. It cannot establish real-user INP, real-device distributions, Search Console performance or rankings. Keep those outcomes marked NOT MEASURED until real field data is available.

Official setup and configuration references: https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md

## Google Search Console

1. Confirm the production domain with the business owner.
2. Add the domain property in https://search.google.com/search-console/about.
3. Complete DNS or supported ownership verification.
4. Submit the generated sitemap only after `NEXT_PUBLIC_SITE_URL` is configured to the verified production origin.
5. Review indexing, queries, clicks, impressions, country/device and page reports.
6. Export data or authorize a read-only Search Console API connection if desired.

API guide: https://developers.google.com/webmaster-tools/v1/how-tos/search_analytics

## Bing Webmaster Tools

1. Add and verify the same production domain at https://www.bing.com/webmasters/.
2. Inspect crawl/index issues and submit the sitemap.
3. Consider IndexNow for changed URLs when its current protocol and Bing setup are understood: https://www.indexnow.org/.

IndexNow does not submit URLs to Google.

## AI referrals

Use privacy-compliant analytics or server/CDN logs only after owner approval. Do not add tracking pixels, cookies or external scripts without a documented need and privacy review.

## What is not yet measured

- Search Console impressions, clicks, queries or positions.
- Bing indexation and referrals.
- Real-user Core Web Vitals.
- Organic backlinks and third-party mentions.
- AI citations, mentions or recommendation share.
- Google Business Profile views/actions/reviews.

Do not invent these values. A local CI audit cannot measure them.

## Bundle composition analysis

The repository includes `npm run bundle:analyze`, using the built-in Turbopack analyzer available in the pinned Next.js 16.4.6 release. The `Bundle analysis` GitHub Actions workflow uploads the route/module graph to the `next-bundle-analysis-{run number}` artifact for 14 days. Use this report to trace large client chunks to their import chains before changing application code.

The analyzer is diagnostic only. It does not measure runtime usage or replace the mobile Lighthouse reports. Full operating notes and recent run evidence are in [BUNDLE_ANALYSIS.md](BUNDLE_ANALYSIS.md).
