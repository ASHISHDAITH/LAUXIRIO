# Brand entity facts — Velvet Salon and Spa

This file is the public-fact reference for SEO/AEO/GEO work. The canonical code source is `src/config/business.ts`.

## Confirmed by the business owner

- Public business name: **Velvet Salon and Spa**
- Audience: **Women**. This is a ladies’ hair and beauty salon, not a unisex salon (owner correction, 17 December 2026).
- Business category: **Beauty salon**.
- Full postal address: **Shop No. 4, Krishna Changa Naik Marg, Seawoods West, Sector 44A, Seawoods, Navi Mumbai, Maharashtra 400706, India**
- Address locality field in code: Seawoods, Navi Mumbai
- Region: Maharashtra
- Postal code: 400706
- Country code: IN
- Google Maps listing: owner-provided share link in `src/config/business.ts` (`https://share.google/KMmaQpsQDrFtdXTSc`). The public listing matches the business name and configured Seawoods address.
- Listed opening hours: **Daily, 11:30 AM–8:00 PM**, as displayed on the owner-provided Google Maps listing and in `src/config/business.ts`.

## Website configuration

- Repository: https://github.com/ASHISHDAITH/LAUXIRIO
- Current public Worker origin: **https://velvet-salon-spa.noa660219.workers.dev** (owner-confirmed deployment URL, 17 December 2026).
- This is the live crawl target. Confirm that build-time `NEXT_PUBLIC_SITE_URL` matches this origin by inspecting production canonicals, social metadata and sitemap; the existence of the Worker alone does not prove those tags are populated.
- If a custom domain replaces the Worker URL, update this record, `public/llms.txt`, and the daily workflow together.

## Not supplied or not verified

- Public telephone number.
- Public email address.
- Geographic coordinates.
- Official social profile URLs.
- Founding date.
- Owner/founder/staff identities.
- Staff biographies or qualifications.
- Awards or certifications.
- Customer count, ratings or reviews.
- Service prices and service durations.

Do not add these details to copy, JSON-LD, maps embeds, outreach messages or agent context until confirmed by the owner.

## Verified on-site service catalog

The current women-focused site configuration contains five service IDs:
- `signature-cut` — Signature cut
- `dimensional-colour` — Dimensional colour
- `hair-scalp-ritual` — Hair & scalp ritual
- `bridal-beauty` — Bridal & occasion beauty
- `consultation` — Personal consultation

The former `grooming-ritual` service was removed from the public site because the salon is not unisex. Published backend entries containing unisex, men's, barbering, beard or grooming-only copy are filtered from the frontend. Public availability, service duration and price still require operational confirmation.

## Media/reputation context

- Public imagery uses raster Pexels stock photographs registered in `src/config/media.ts`; all remain pending separate model/property-rights review.
- Stock photographs are illustrative, not actual Velvet staff, customers, completed work or premises.
- The 3D salon scene is a stylized, code-generated concept, not actual staff, customers or premises.
- Owner-supplied staff portraits, client-work photography and actual-premises photography remain outstanding.
- Genuine review data, citations and independent mentions have not been approved for publication.

