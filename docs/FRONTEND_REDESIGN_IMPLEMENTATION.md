# LAUXIRIO frontend redesign — implementation record

**Branch:** `frontend/premium-editorial-redesign`  
**Scope:** Frontend presentation, image selection, responsive composition and interaction styling.  
**Excluded:** Supabase, database, APIs, authentication, enquiry routing, business facts, SEO/AEO/GEO metadata, structured data, Cloudflare deployment and secrets.

## Design direction

The public site now uses one coherent dark editorial system: warm obsidian and espresso surfaces, porcelain and limestone editorial panels, and bronze as a restrained accent. Cormorant Garamond remains the display face; DM Sans remains the interface and body face.

### Design tokens

| Token | Value | Primary use |
|---|---|---|
| Obsidian | `#0B0B0A` | Hero, footer and deep sections |
| Espresso | `#1C1713` | Secondary dark surfaces |
| Porcelain | `#F4F0E8` | Light editorial panels and inverse text |
| Limestone | `#DED4C6` | Raised surfaces |
| Bronze | `#A68A66` | Small accents and rules |
| Olive | `#626456` | Restrained secondary accent |
| Ash stone | `#8D867C` | Supporting metadata |

The presentation layer is in `src/app/premium.css`, loaded after `globals.css`. It defines a 1320px content frame, viewport-scaled gutters, 12-column desktop composition, 8-column tablet reflow and 4-column mobile layouts.

## Implemented presentation changes

- Rebalanced the fixed desktop navbar, active-route styling, contact CTA and full-screen mobile navigation.
- Reworked the homepage hero into a full-height photographic entrance with legible copy and clear enquiry/menu actions.
- Standardised the service-card grid, card captions, secondary service rows and mobile stacking.
- Added the filterable lookbook to the homepage, retaining the existing category filters and keyboard/touch lightbox.
- Added a three-card specialist preview that uses role/specialty data only; it does not invent employee names, biographies or credentials.
- Reworked the craft, studio, visit/FAQ and final enquiry sections into a consistent section rhythm.
- Standardised inner-hero scale, service cards, artist cards, journal feature layout, contact information and footer spacing.
- Reduced decorative motion on service cards, removed 3D tilt/sheens from the primary service presentation and retained reduced-motion styles.
- Kept existing links, CTA components, route behaviour and content loading contracts.

## Photography and media

The frontend now maps the media catalogue to raster Pexels photographs rather than abstract SVG artwork. Pexels sources used in the public presentation include:

| Use | Source |
|---|---|
| Hero portrait | [Pexels photo 29991415](https://www.pexels.com/photo/elegant-portrait-of-a-woman-with-long-dark-hair-29991415/) |
| Haircut detail | [Pexels photo 9992818](https://www.pexels.com/photo/a-man-having-a-haircut-in-a-barber-shop-9992818/) |
| Colour detail | [Pexels photo 29555677](https://www.pexels.com/photo/professional-hair-coloring-session-in-salon-29555677/) |
| Cutting / grooming | [Pexels photo 9992816](https://www.pexels.com/photo/a-man-having-a-haircut-9992816/) |
| Colour application | [Pexels photo 29189919](https://www.pexels.com/photo/professional-hair-styling-session-in-salon-29189919/) |
| Hair finishing / care | [Pexels photo 2504952](https://www.pexels.com/photo/woman-styling-hair-of-customer-2504952/) |
| Barber finishing | [Pexels photo 10024237](https://www.pexels.com/photo/a-barber-drying-the-hair-of-a-customer-using-blow-dryer-10024237/) |
| Salon interior reference | [Pexels photo 7750130](https://www.pexels.com/photo/wide-shot-of-a-hair-salon-7750130/) |
| Bridal / occasion styling | [Pexels photo 37472879](https://www.pexels.com/photo/bride-getting-ready-with-elegant-hairdo-37472879/) |
| Curl / texture styling | [Pexels photo 7128583](https://www.pexels.com/photo/close-up-photo-of-hair-styling-7128583/) |
| Finished updo / styling | [Pexels photo 32894759](https://www.pexels.com/photo/elegant-hairstyle-preparation-in-a-salon-setting-32894759/) |
| Close-up colour process | [Pexels photo 29546551](https://www.pexels.com/photo/close-up-of-hair-coloring-process-in-salon-29546551/) |
| Beard / barbering detail | [Pexels photo 4625645](https://www.pexels.com/photo/a-man-doing-a-haircut-on-his-client-4625645/) |

These are illustrative stock photographs. They are not Velvet staff, client work, completed results, customer testimonials or the actual Seawoods premises. Their records remain `licensed-review-pending` while release/endorsement checks and owner approval are outstanding. Do not promote them to approved production assets without supporting rights evidence.

All standalone `.svg` files under `public/` and the retired SVG media generator have been removed from this branch. The Next Image configuration does not enable SVG rendering, and the former embedded SVG grain texture has been replaced with CSS-only texture. Lucide vector paths remain only as interface icons, not as content imagery.

## Truth and content constraints

- Do not invent stylist names, team credentials, client reviews, prices, opening hours, phone numbers or actual premises details.
- Keep disclosure copy for illustrative stock and the salon-interior reference.
- Use owner-supplied, rights-cleared photography to replace stock references when available.
- Keep the existing WhatsApp/contact fallback; do not introduce a fake booking engine or appointment confirmation.

## Validation and release

The branch must pass the repository's GitHub Actions checks before merge: lint, TypeScript, unit tests and production build. Browser screenshot review at desktop, tablet and mobile widths is still required before production release. The media audit should be regenerated with `npm run audit:media`; pending stock-rights review is expected to keep the commercial media status NOT READY until cleared.
