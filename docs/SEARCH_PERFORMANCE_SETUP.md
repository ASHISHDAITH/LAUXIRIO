# Search performance setup

External search data is not currently connected.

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
