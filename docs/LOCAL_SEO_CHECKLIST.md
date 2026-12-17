# Local SEO checklist — owner actions

The website currently contains the owner-confirmed business name and address. The Google Maps URL is an address search, not a verified business Place ID.

## Website checks (code-managed)

- [x] Central business name and address in `src/config/business.ts`.
- [x] Same data used by the shared footer and local-business JSON-LD.
- [x] Get Directions uses the owner-provided Maps address-search URL.
- [x] No guessed telephone, email, hours, coordinates, rating or social profile in schema.
- [ ] Configure `NEXT_PUBLIC_SITE_URL` after the production domain is confirmed.
- [ ] Re-run the SEO audit after the production origin is configured.

## Google Business Profile (requires owner account)

- [ ] Locate/claim the exact Velvet Salon and Spa listing.
- [ ] Verify the listing pin is Shop No. 4, Krishna Changa Naik Marg, Seawoods West, Sector 44A, Seawoods, Navi Mumbai, Maharashtra 400706.
- [ ] Confirm public business name policy-compliant and matches storefront/business documents.
- [ ] Confirm primary/secondary categories based on actual services.
- [ ] Add public phone, website and hours only after owner confirmation.
- [ ] Confirm service list, service area and booking link.
- [ ] Upload genuine owner-approved exterior/interior/team photographs, not stock placeholders.
- [ ] Complete Google's verification process.
- [ ] Replace the current address-search URL with a verified listing URL only after exact pin/Place ID is confirmed.

## Third-party directories and NAP consistency

- [ ] Create an inventory of relevant directories actually used by local customers.
- [ ] Verify exact name/address/phone against owner records before creating or editing listings.
- [ ] Record the profile URL and check date for each source.
- [ ] Correct stale/inaccurate listings only with authorized access.
- [ ] Do not create duplicate listings or submit the business to bulk low-quality directories.

## Reviews and reputation

- [ ] Request honest reviews from all eligible customers using a neutral process.
- [ ] Never buy, fabricate, gate or selectively solicit only positive reviews.
- [ ] Do not offer rewards for positive ratings.
- [ ] Save the genuine platform URL and current review count/date only when observed.

## Required owner inputs

The site currently uses the owner-confirmed Cloudflare Worker origin; a custom domain has not been verified. Public telephone, public email, opening hours, exact Maps place pin/Place ID, confirmed public social profiles and review-platform records remain outstanding.


## Search Console and AI-search measurement

- [ ] Verify the production Worker origin in Google Search Console (or verify the custom domain after one is confirmed).
- [ ] Submit `https://velvet-salon-spa.noa660219.workers.dev/sitemap.xml` after the current Worker build is deployed.
- [ ] Review Page Indexing and URL Inspection for the four intended indexable routes.
- [ ] Check the Google Search Console performance reports, including any available generative-AI reporting for the property; do not infer impressions or citations from the GEO CLI score.
- [ ] Verify the site in Bing Webmaster Tools and submit the same sitemap.
- [ ] Confirm that the CDN/WAF serves the site to the published search crawler IP ranges. A permissive robots.txt alone does not prove fetch access.
