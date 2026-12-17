# Velvet Salon and Spa — Reference Research & Salon-First Creative Direction

> **Historical brief notice (17 December 2026):** This document records an earlier planning brief that described Velvet Salon and Spa as unisex. The owner has since clarified that the business is a ladies’ / women-focused hair and beauty salon, not a unisex salon. Current requirements are in `docs/BRAND_ENTITY_FACTS.md`, `src/config/business.ts` and `PROJECT_MEMORY.md`.


## Brief source

This direction follows the uploaded Master Prompt: World-Class Luxury Unisex Salon Website. Its core requirements are to study international salon references, establish an original identity before coding, make salon services and booking/enquiry journeys clear, use properly licensed or owned media, and verify responsive behaviour and accessibility.

## Research snapshot

The supplied reference list spans European salon houses, New York artist-led studios, Asian salons with strong hair-look portfolios, Australian salon groups and beauty brands. The first research pass used live/indexed official-site content. This is a directional snapshot, not a claim that all 50 websites have received a complete page-by-page audit. A full manual audit still needs screenshots and mobile interaction checks for every reference.

### Verified observations from accessible official references

| Reference | Observed strengths | Design lesson for Velvet |
|---|---|---|
| Andrew Jose | Clear salon identity, physical-space story, named team, booking action, editorial journal and service expertise. | Connect craft to real people, the actual salon and clear next steps. |
| Haug London Haus | Warm, welcoming language; expert colour/cutting/styling focus; experience details. | Premium can feel human and inviting, not distant or abstract. |
| Thomas Taft Salon | Service breadth, language/inclusion detail, amenities, stylist matching and strong appointment pathways. | Reduce booking uncertainty with practical service and visit information. |
| Chez Vous Hair | Latest work organised by hair outcomes, detailed trend categories, service-specific education and testimonials. | Let the work and useful hair guidance lead the lookbook. |
| UMI Salon | Interior photography, stylist-led identity, considered space and a clear appointment action. | Treat the physical salon as a major part of the brand. |
| Nine Zero One | Booking, team, weddings, academy and brand ecosystem are easy to discover. | Keep navigation and service paths legible as the business grows. |
| Aldo Coppola | Heritage, founder story, booking enquiry and client experience are prominent. | Use provenance and human proof where the owner can substantiate it. |
| MSC Salons | Founder expertise, location, service categories and luxury destination positioning. | Make expertise and location concrete rather than relying on luxury adjectives. |

### Sources checked

- Andrew Jose: https://andrewjose.com/
- Haug London Haus: https://www.hauglondon.com/
- Thomas Taft Salon: https://www.thomastaftsalon.com/home
- Chez Vous Hair: https://chezvoushair.com/
- UMI Salon: https://www.umisalon.com/
- Nine Zero One: https://ninezeroonesalon.com/
- Aldo Coppola: https://www.aldo-coppola.co.uk/
- MSC Salons: https://www.mscsalons.com/

### Remaining reference audit

The remaining supplied references are retained in the uploaded prompt. Their full audit is not marked complete here. Before final design sign-off, inspect each reference's home, service, team, gallery, contact and mobile navigation experiences, record what is actually observable, and distinguish unavailable or changed sites from completed reviews. Do not copy another salon's identity, layouts or media.

## Creative direction: Contemporary salon hospitality

Positioning: a welcoming, design-conscious unisex salon in Seawoods, Navi Mumbai. It should read immediately as a place to get hair, beauty and grooming services, while retaining the calm and craft of a premium hospitality brand.

### Visual system

- Palette: warm chalk #F4F0E9, sand #EEE7DC, putty #CFC0AD, walnut #352B23, muted bronze #927454, deep espresso #29231E.
- Typography: Cormorant Garamond for expressive salon headlines; DM Sans for navigation, service descriptions and practical information.
- Composition: editorial headline paired with a strong salon-space image; clear service grid; generous but useful whitespace; consistent alignment and quiet dividers.
- Photography: genuine salon interior, styling stations, wash area, hair texture, colour work and real team portraits. Images of clients or staff require appropriate consent. Use approved/licensed placeholders only until owner assets are supplied.
- Motion: short, restrained transitions. Respect reduced-motion settings. No long intro animation before a visitor can understand the salon.
- Conversion: enquiry action in the hero, relevant service-specific WhatsApp prompts, location and directions. No fake calendar or appointment confirmation.

## Homepage implementation in this branch

The first salon-first pass replaces the abstract landing page with:

1. A direct salon hero: “A good hair day starts here”, service proposition and Seawoods location.
2. A salon interior concept illustration, clearly disclosed as an illustration rather than a photo of the actual premises.
3. A compact trust strip for consultation, unisex services, personal style and location.
4. Five service families: haircuts/styling, hair colour, hair/scalp care, grooming, bridal/occasion.
5. A consultation explainer with an honest WhatsApp enquiry CTA.
6. A reference lookbook using existing first-party concept artwork, explicitly labelled as concepts and not completed client work.
7. A location section using the address already present in the project.

The existing Supabase content source, WhatsApp click-to-chat architecture, SEO and accessibility foundations remain in place. No booking calendar, payments, customer account, CRM or automated messaging has been invented.

## Asset and content blockers

The current repository's visual library is first-party abstract SVG artwork. It is not real salon photography. This branch adds one salon-interior illustration to establish the new composition, with an explicit disclosure. Replace concept art before public launch with:

- Exterior / entrance and reception.
- Wide interior and styling stations.
- Wash stations and treatment room, if present.
- Real service outcomes across haircuts, colour, texture and grooming.
- Team portraits and short verified bios.
- Owner-approved brand story and service descriptions.

Do not publish invented prices, durations, staff names, qualifications, testimonials, opening hours or facility claims. The booking journey remains WhatsApp enquiry only until a real booking provider is selected and configured.

## Quality gates before merge

- Run install, typecheck, lint, unit/integration tests and production build.
- Verify all homepage and internal links.
- Check desktop, tablet and mobile screenshots.
- Check keyboard navigation, focus visibility, reduced motion and screen-reader labels.
- Check image alt text and concept/real-media disclosures.
- Confirm WhatsApp is hidden or shows the configured action only when a verified number exists.
- Confirm location/address and contact details with the owner.
- Do not merge or deploy to production based on a preview build alone.