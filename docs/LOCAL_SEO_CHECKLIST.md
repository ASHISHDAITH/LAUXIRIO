# Local SEO checklist — owner actions

The website currently contains the owner-confirmed business name and address. The Google Maps URL is an address search, not a verified business Place ID.

## Website checks (code-managed)

- [x] Central business name and address in `src/config/business.ts`.
- [x] Same data used by the shared footer and local-business JSON-LD.
- [x] Get Directions uses the owner-provided Maps address-search URL.
- [x] No guessed telephone, email, hours, coordinates, rating or social profile in schema.
- [x] Set the canonical production origin from the owner-entered GitHub Website field in `src/config/business.ts` (`business.websiteOrigin`).
- [x] Keep `NEXT_PUBLIC_SITE_URL` as an optional build-time override for a separately verified custom domain.
- [x] Generate absolute canonical, Open Graph, Twitter and sitemap URLs from the shared origin source.
- [ ] Verify the public worker origin, `/robots.txt` and `/sitemap.xml` over HTTP from an external network and confirm no CDN/WAF challenge blocks search crawlers.

## Google Business Profile (requires owner account)

- [ ] Locate/claim the exact Velvet Salon and Spa listing.
- [ ] Verify the listing pin is Shop No. 4, Krishna Changa Naik Marg, Seawoods West, Sector 44A, Seawoods, Navi Mumbai, Maharashtra 400706.
- [ ] Confirm public business name policy-compliant and matches storefront/business documents.
- [ ] Confirm primary/secondary categories based on actual services.
- [ ] Add public phone, website and hours only after owner confirmation.
- [ ] Confirm the public service list, any owner-approved service area and the customer enquiry/contact link. The website does not offer online booking.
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

The production origin is configured from the repository Website field; external reachability remains to be checked. The website still lacks a verified public telephone, public email, opening hours, exact Maps place pin, confirmed public social profiles, GBP listing details and review-platform records.
