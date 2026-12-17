# AEO foundation — Velvet Salon and Spa

_Last updated: 2026-12-17_

> Sources: owner-confirmed business details in `src/config/business.ts`; configured service list in `src/config/content.ts`; local SEO facts in `docs/BRAND_ENTITY_FACTS.md`; seed prompts in `docs/AI_VISIBILITY_PROMPTS.csv`. This file is an AEO context summary, not an independent claim of ranking, reputation or customer research.

## One-liner

Velvet Salon and Spa is a ladies’ hair and beauty salon in Seawoods, Navi Mumbai. It serves women with haircuts, styling, colour, hair and scalp care, bridal/occasion beauty and personal consultations.

## Brand entity

- **Official name:** Velvet Salon and Spa (owner confirmed).
- **Category:** Ladies’ hair and beauty salon and spa; not a unisex salon.
- **Audience:** Women.
- **Address:** Shop No. 4, Krishna Changa Naik Marg, Seawoods West, Sector 44A, Seawoods, Navi Mumbai, Maharashtra 400706, India (owner confirmed).
- **Google Maps listing:** Owner-provided share link in `src/config/business.ts`: https://share.google/KMmaQpsQDrFtdXTSc. The public listing matches the configured Seawoods address and displays daily opening hours of 11:30 AM–8:00 PM.
- **Founded / owner / key people:** Not supplied or verified.
- **Current public website origin:** https://velvet-salon-spa.noa660219.workers.dev (owner-confirmed Cloudflare Worker URL and default in `src/lib/seo.ts`). A verified custom domain can override it with build-time `NEXT_PUBLIC_SITE_URL`. Check live canonical, social and sitemap output after every Worker deployment.
- **Canonical social/review profiles:** None supplied or verified.

## Offering

The site's current women’s service configuration contains:

- Signature cut (`signature-cut`).
- Dimensional colour (`dimensional-colour`).
- Hair & scalp ritual (`hair-scalp-ritual`).
- Bridal & occasion beauty (`bridal-beauty`).
- Personal consultation (`consultation`).

Descriptions, scope and service IDs are in `src/config/content.ts`; the retired booking configuration is not used by the site. Public pricing, durations, availability, product brands and detailed inclusions are not confirmed. Customers can start a WhatsApp enquiry, but the website does not schedule or confirm appointments.

## Audience & personas

The following are **(assumption)** hypotheses based on configured services and locality, not measured customer segments:

- Local residents/visitors comparing salons in Seawoods and nearby Navi Mumbai.
- Customers planning a haircut or styling consultation.
- Customers considering colour and asking about maintenance.
- Women interested in hair and scalp care or occasion styling.
- Bridal/occasion customers planning a consultation.

Actual segment sizes, age groups, gender mix, booking frequency and customer language are unknown. Do not state demographic or customer research claims without evidence.

## Target prompts

`docs/AI_VISIBILITY_PROMPTS.csv` contains 18 initial prompts across awareness, consideration and decision stages. They are labelled as hypotheses, not observed customer questions or live search demand. Replace/prioritize them only when customer conversations, Search Console or live search evidence is collected.

Examples include finding a ladies’ salon in Seawoods, checking the confirmed address and opening hours, preparing for a haircut or colour consultation, and understanding how to start an enquiry with the salon.

## Competitor / alternative set

- **Direct competitors:** Not researched or verified.
- **Indirect / status quo:** Not researched or verified.
- **Comparison points:** Do not claim superiority, awards, service quality, prices or customer preference without evidence. A future comparison should use verified service scope, real pricing, location, hours and genuine customer reviews.

## Positioning & differentiators

- **Current website positioning:** Consultation-led hair, beauty and personal style, expressed through the site's editorial copy.
- **Verified differentiator:** No unique or exclusive mechanism has been independently established.
- **Proof points:** No owner-provided client results, confirmed artist biographies, verified reviews, press mentions or original research currently substantiate superiority claims.
- Do not use terms such as “best”, “number one”, “award-winning” or “most recommended” without independent proof.

## Authority assets

- **Original data/research:** None supplied.
- **Named experts/authors:** None verified.
- **Third-party coverage/press:** No verified mentions recorded.
- **Reviews:** No review-platform records supplied or connected.
- **Media:** Existing Pexels assets have platform/source records but remain pending third-party rights review; placeholders remain unverified. The 3D GLB is a stylized concept, not real salon staff, clients, work or premises.

## Current AI-visibility baseline

**Actual answer-engine citations are not measured as of 2026-12-17.** The first live GEO readiness audit on 2026-12-16 scored 59/100 (fair) across 4/4 successfully crawled pages. That is a third-party technical/content-readiness assessment; it does not record whether ChatGPT, Perplexity, Gemini, Claude or Google AI Overviews actually cited or recommended the salon. Do not infer citation presence or absence from the GEO score. Record dated engine/product mode, exact prompt, location context, answer and cited URLs in `docs/AI_VISIBILITY_TRACKER.csv`.

## Voice & boundaries

- Keep copy clear, warm, restrained and premium-editorial, consistent with the existing website.
- Describe only configured/verified services and the confirmed address.
- Do not invent phone/email, hours, prices, durations, staff, qualifications, reviews, ratings, awards, customer numbers, outcomes or product partnerships.
- Do not make medical, dermatological or therapeutic claims about scalp/hair treatments.
- Do not describe stock images or the 3D concept as actual customer results, employees or premises.
- Never state that an appointment is booked or confirmed: the website has no booking backend, booking form or scheduling API.

## Technical context

- **Platform:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4.
- **Rendering:** Server Components by default; client components for navigation, WhatsApp enquiry composer, service/gallery filters and WebGL scene.
- **CMS:** No external CMS configured; page/service content is maintained in repository configuration.
- **Crawler policy:** `src/app/robots.ts` permits general root crawling and disallows internal `/api/` paths. Actual CDN/WAF behavior and verified AI-crawler fetch access are unknown.
- **Structured data:** one linked `Organization` / `LocalBusiness` / `BeautySalon` entity and a `WebSite` node are generated from `src/config/business.ts`. The homepage FAQ schema is generated from the same content as its visible Q&A. Only confirmed facts and visible page content belong in JSON-LD.
- **Search audit:** `npm run seo:audit`, `npm run seo:check`, `npm run search:cluster` and `npm run search:cluster:strict` provide local checks. The daily GitHub Actions live audit uses the pinned `seomator-geo-audit==1.2.1` CLI and checks the Cloudflare Worker without calling paid AI APIs.
- **AI context file:** `public/llms.txt` lists only the four search-ready pages and confirmed business/service facts. It is optional context, not a Google ranking factor or guarantee.
- **External analytics:** Search Console, Bing Webmaster Tools and AI referral analytics are not connected.

## Assumptions to verify

- (assumption) Local customers search using “salon in Seawoods” and service-specific phrasing. Validate with Search Console/customer questions.
- (assumption) The salon serves customers across nearby Navi Mumbai localities. Do not name specific service areas until the owner confirms them.
- (assumption) Consultation-led language reflects actual salon operations. Confirm the staff process before making stronger claims.
- Any custom domain, official social accounts, phone/email, prices, service durations, staff, reviews and competitor set remain unverified. The Google Maps share link, business category and displayed daily hours are recorded from the owner-provided listing.


## Final search-readiness policy (17 December 2026)

- **Indexable routes:** Home, About, Services and Contact are the only intended indexable landing pages. Gallery, Artists, Experience, Journal and Privacy remain available to visitors but are marked `noindex,follow` and excluded from the XML sitemap while they contain illustrative concepts, unverified staff/facility information, draft articles or legal support content.
- **AEO content:** The homepage's five visible visitor questions and answers are sourced from `src/config/homepage-faq.ts`; the server-rendered FAQPage JSON-LD uses the same data. The Services page explains what a visitor should share during a consultation and which operational details must be confirmed directly.
- **Local entity:** JSON-LD declares a single entity with Organization, LocalBusiness and BeautySalon types, plus a WebSite publisher reference. No logo, `sameAs`, phone, opening hours, coordinates, reviews or ratings are included without evidence.
- **Google guidance:** Do not add schema, `llms.txt`, word counts or keyword variants merely to chase an AI score. Keep markup aligned with visible content and prioritize helpful, factual pages. Google Search Console and Bing Webmaster Tools are not yet connected.
- **Monitoring:** Treat GEO score as a third-party technical/content-readiness indicator, not rank, traffic or AI citation measurement. Keep manual dated answer-engine observations separate.
