# Media asset register

## Current frontend media set — 2026-12-17

The premium editorial frontend maps visible media placements to raster Pexels photographs. The runtime source of truth is `src/config/media.ts`. The catalogue contains 13 distinct photographic sources:

| Photo | Creator | Intended use | Source | Status |
|---|---|---|---|---|
| Pexels 29991415 | Antonio Friedemann | Hero / editorial portrait | [Pexels](https://www.pexels.com/photo/elegant-portrait-of-a-woman-with-long-dark-hair-29991415/) | `licensed-review-pending` |
| Pexels 9992816 | Alex Urezkov | Cutting / haircut | [Pexels](https://www.pexels.com/photo/a-man-having-a-haircut-9992816/) | `licensed-review-pending` |
| Pexels 9992818 | Alex Urezkov | Additional haircut / cutting detail | [Pexels](https://www.pexels.com/photo/a-man-having-a-haircut-in-a-barber-shop-9992818/) | `licensed-review-pending` |
| Pexels 29555677 | Doğan Alpaslan Demir | Hair colour application | [Pexels](https://www.pexels.com/photo/professional-hair-coloring-session-in-salon-29555677/) | `licensed-review-pending` |
| Pexels 29189919 | SIE7E | Colour application | [Pexels](https://www.pexels.com/photo/professional-hair-styling-session-in-salon-29189919/) | `licensed-review-pending` |
| Pexels 2504952 | Rene Terp | Hair finishing / care | [Pexels](https://www.pexels.com/photo/woman-styling-hair-of-customer-2504952/) | `licensed-review-pending` |
| Pexels 10024237 | Alex Urezkov | Barber finishing | [Pexels](https://www.pexels.com/photo/a-barber-drying-the-hair-of-a-customer-using-blow-dryer-10024237/) | `licensed-review-pending` |
| Pexels 7750130 | Max Vakhtbovych | Generic salon-interior reference | [Pexels](https://www.pexels.com/photo/wide-shot-of-a-hair-salon-7750130/) | `licensed-review-pending` |
| Pexels 37472879 | Alexander Mass | Bridal / occasion styling | [Pexels](https://www.pexels.com/photo/bride-getting-ready-with-elegant-hairdo-37472879/) | `licensed-review-pending` |
| Pexels 7128583 | cottonbro studio | Curl / texture styling | [Pexels](https://www.pexels.com/photo/close-up-photo-of-hair-styling-7128583/) | `licensed-review-pending` |
| Pexels 32894759 | Ayumi Photo | Finished updo / styling | [Pexels](https://www.pexels.com/photo/elegant-hairstyle-preparation-in-a-salon-setting-32894759/) | `licensed-review-pending` |
| Pexels 29546551 | Doğan Alpaslan Demir | Close-up colour process | [Pexels](https://www.pexels.com/photo/close-up-of-hair-coloring-process-in-salon-29546551/) | `licensed-review-pending` |
| Pexels 4625645 | Antoni Shkraba | Beard / barbering detail | [Pexels](https://www.pexels.com/photo/a-man-doing-a-haircut-on-his-client-4625645/) | `licensed-review-pending` |

Pexels' platform license/source page is recorded in the media catalogue. This does not establish separate model/property releases, implied endorsement rights or owner approval. All stock images remain illustrative only; they must not be represented as Velvet employees, clients, completed salon work or the actual Seawoods premises. The interior photograph is a generic reference, not a photograph of the business.

The runtime media catalogue no longer maps public pages to `public/media/original/*.svg`, and `next.config.ts` no longer enables SVG image rendering. The old SVG assets and generator are retained as historical repository files only; no public page image placement should reference them.

**Release state:** photo-led frontend composition is implemented; rights review and owner-approved team, client-work and actual-premises photography remain outstanding. Regenerate `docs/MEDIA_AUDIT.md` using `npm run audit:media` before commercial media approval.

---

## Historical Phase 30 homepage concept assets — 2026-12-14 (superseded on this branch)

The earlier dark-luxury homepage branch added two locally stored AI-generated concept assets under `public/media/campaign/`. These were replaced in the frontend-redesign branch by raster stock-photo references, and are no longer part of the runtime media catalogue.

| File | Use | Provenance | Status |
|---|---|---|---|
| `hero-model.webp` | Homepage portrait arch | Generated with OpenAI ImageGen and cropped for the page mockup | `unverified-placeholder` |
| `interior-concept.webp` | Homepage studio concept panel | Generated with OpenAI ImageGen for visual direction | `unverified-placeholder` |

These are temporary editorial concepts only. They do not depict a verified Velvet Salon and Spa employee, client, completed service result or actual premises. Visible captions remain in the homepage. In the historical implementation, both records were marked `unverified-placeholder` in `src/config/media.ts`; that mapping has since been replaced; do not change them to an approved status without owner review and the applicable evidence. The next `npm run audit:media` run will report two unverified placeholders and the media release will remain NOT READY until the owner supplies or approves replacement assets.


## Historical baseline (2026-12-13; superseded by later phase records)

All 22 public media placements are served from original, project-owned SVG artwork created inside this repository. The catalog uses **14 unique SVG files** under `public/media/original/` across those 22 placements. No third-party images remain in public usage. The 14 Pexels stock references and eight Unsplash placeholder references that previously populated the catalog have been removed from public placements and are retained below for audit history only.

| Item | Current record |
|---|---|
| Owner / creator recorded for current artwork | Velvet Salon and Spa |
| Acquisition / creation date recorded | 2026-12-13 |
| Rights classification | First-party artwork authored in this repository; no third-party rights holder is recorded |
| Generator | [`scripts/generate-original-media.mjs`](./scripts/generate-original-media.mjs) |
| Unique artwork files | `public/media/original/*.svg` (14 files) |
| Public catalog placements | 22 |
| Per-placement metadata | [`src/config/media.ts`](./src/config/media.ts) |
| Replacement manifest | [`production/MASTER_MEDIA_REPLACEMENT_MANIFEST.csv`](./production/MASTER_MEDIA_REPLACEMENT_MANIFEST.csv) |
| Audit command | `npm run audit:media` (regenerates [`docs/MEDIA_AUDIT.md`](./docs/MEDIA_AUDIT.md)) |

The artwork is abstract and editorial: procedural line, texture and colour-field studies in the brand palette (obsidian `#11110f`, porcelain `#f4efe7`, bronze `#9c8061`, antique gold `#c8a878`, warm muted `#cfc7bb`). It does **not** depict identifiable people, customers, staff, the premises, or a trademarked product. It must not be described as real salon photography, an actual client result, actual staff, the physical premises, or verified campaign output.

Each SVG is expected to carry a `<title>`, a `<desc>`, a `viewBox` and `preserveAspectRatio`. The project serves these SVGs through `next/image` with `dangerouslyAllowSVG: true` and `contentDispositionType: "attachment"`; retain the security and download behaviour documented in `next.config.ts`.

The current per-placement catalog records `status: "approved-owned"`, `creator: "Velvet Salon and Spa"`, a first-party source path, this register as the ownership record, in-repository authorship evidence, and `acquisitionDate: "2026-12-13"`. The Phase 28 audit reported 22 approved placements, zero pending rights review, zero placeholders and zero structural errors. Re-run the media audit after any asset or metadata changes; this register does not replace the audit output or any owner approval required for future photography.

### Current replacement map

All 22 rows below refer to placements, not 22 distinct artwork files.

| Placement | Previous source | Current artwork |
|---|---|---|
| Homepage hero poster | Pexels `6487888` | `public/media/original/hero-poster.svg` |
| Homepage secondary editorial image | Pexels `4066506` | `public/media/original/hero-inset.svg` |
| Homepage philosophy section | Pexels `3356170` | `public/media/original/service-detail.svg` |
| Service menu: signature cut | Pexels `6503332` | `public/media/original/gallery-editorial.svg` |
| Service menu: dimensional colour | Pexels `6391646` | `public/media/original/gallery-colour.svg` |
| Service menu: hair and scalp care | Pexels `23349912` | `public/media/original/gallery-texture.svg` |
| Service menu: grooming | Pexels `12464843` | `public/media/original/gallery-grooming.svg` |
| Service menu: bridal and occasion | Pexels `15507425` | `public/media/original/gallery-bridal.svg` |
| Service menu: consultation | Pexels `28868043` | `public/media/original/gallery-styling.svg` |
| Lookbook: haircuts and styling | Pexels `3993442` | `public/media/original/gallery-editorial.svg` |
| Lookbook: colour | Pexels `29555682` | `public/media/original/gallery-colour.svg` |
| Lookbook: bridal and occasion styling | Pexels `38530649` | `public/media/original/gallery-bridal.svg` |
| Lookbook: grooming | Pexels `32329615` | `public/media/original/gallery-grooming.svg` |
| Lookbook: texture | Pexels `23349887` | `public/media/original/gallery-texture.svg` |
| Lookbook: editorial styling | Unsplash placeholder | `public/media/original/gallery-styling.svg` |
| Lookbook: beauty editorial | Unsplash placeholder | `public/media/original/gallery-portrait.svg` |
| Lookbook: colour study | Unsplash placeholder | `public/media/original/gallery-colour-study.svg` |
| Artists: hair artist placeholder | Unsplash placeholder | `public/media/original/artist-profile.svg` |
| Artists: colour artist placeholder | Unsplash placeholder | `public/media/original/artist-profile.svg` |
| Artists: beauty and grooming placeholder | Unsplash placeholder | `public/media/original/artist-profile.svg` |
| Studio: interior concept | Unsplash placeholder | `public/media/original/studio-interior.svg` |
| Studio: detail concept | Unsplash placeholder | `public/media/original/studio-detail.svg` |

---

## Historical archive — `REMOVED_FROM_PUBLIC_USAGE`

The following sections are retained for provenance and audit history only. **None of these third-party assets remains in current public usage.** Historical optimized `.webp` derivatives may still exist under `public/media/{hero,services,gallery}/`; their presence on disk does not mean they are approved or referenced by the current public catalog. The old remote `images.unsplash.com` placeholder URLs were removed from current placements.

### Archived Pexels stock references (14; all `REMOVED_FROM_PUBLIC_USAGE`)

These references were previously recorded as `licensed-review-pending`, with an acquisition date of 2026-11-25 and a Pexels platform-license URL. The platform license and creator attribution were recorded as provenance, but separate model/property releases and other third-party permission records were not held. Therefore, none of these assets was approved for final public use.

| Pexels photo | Creator as recorded | Former placement | Former local file | Original asset page | Disposition |
|---|---|---|---|---|---|
| `6487888` | Matheus Wladeka | Homepage hero poster | `public/media/hero/hero-stylist-detail.webp` | [Pexels](https://www.pexels.com/photo/close-up-of-the-hands-of-a-hairdresser-at-work-6487888/) | `REMOVED_FROM_PUBLIC_USAGE` |
| `4066506` | Alexander Krivitskiy | Homepage secondary editorial image | `public/media/hero/hero-inset-hair-texture.webp` | [Pexels](https://www.pexels.com/photo/shallow-focus-photo-of-hair-4066506/) | `REMOVED_FROM_PUBLIC_USAGE` |
| `3356170` | Engin Akyurt | Homepage philosophy image | `public/media/services/precision-cut-detail.webp` | [Pexels](https://www.pexels.com/photo/person-cutting-hair-3356170/) | `REMOVED_FROM_PUBLIC_USAGE` |
| `6503332` | Nadezhda Moryak | Signature cut service | `public/media/services/signature-cut-process.webp` | [Pexels](https://www.pexels.com/photo/close-up-photo-of-person-combing-a-hair-6503332/) | `REMOVED_FROM_PUBLIC_USAGE` |
| `6391646` | Lyn [Lynbot] Michelle | Dimensional colour service | `public/media/services/dimensional-colour-curls.webp` | [Pexels](https://www.pexels.com/photo/a-back-view-of-a-woman-in-denim-jacket-with-a-curly-hair-6391646/) | `REMOVED_FROM_PUBLIC_USAGE` |
| `23349912` | Oleskandra Biliak | Hair and scalp service | `public/media/services/hair-scalp-care-detail.webp` | [Pexels](https://www.pexels.com/photo/a-hairdresser-combing-clients-hair-23349912/) | `REMOVED_FROM_PUBLIC_USAGE` |
| `12464843` | Izzet Çakallı | Grooming service | `public/media/services/grooming-detail.webp` | [Pexels](https://www.pexels.com/photo/shaving-and-equipment-at-the-barbershop-12464843/) | `REMOVED_FROM_PUBLIC_USAGE` |
| `15507425` | Alina Skazka | Bridal and occasion service | `public/media/services/bridal-updo-detail.webp` | [Pexels](https://www.pexels.com/photo/close-up-shot-of-woman-s-hair-15507425/) | `REMOVED_FROM_PUBLIC_USAGE` |
| `28868043` | Jonathan Borba | Personal consultation service | `public/media/services/consultation-colour-swatches.webp` | [Pexels](https://www.pexels.com/photo/person-choosing-hair-color-from-sample-palette-28868043/) | `REMOVED_FROM_PUBLIC_USAGE` |
| `3993442` | cottonbro studio | Lookbook haircut / journal preview | `public/media/gallery/editorial-cut-process.webp` | [Pexels](https://www.pexels.com/photo/woman-getting-a-haircut-3993442/) | `REMOVED_FROM_PUBLIC_USAGE` |
| `29555682` | Doğan Alpaslan Demir | Lookbook colour-process / journal preview | `public/media/gallery/colour-process-reference.webp` | [Pexels](https://www.pexels.com/photo/professional-hair-coloring-session-in-salon-29555682/) | `REMOVED_FROM_PUBLIC_USAGE` |
| `38530649` | Luis Morales Torres | Lookbook bridal / occasion | `public/media/gallery/bridal-updo-inspiration.webp` | [Pexels](https://www.pexels.com/photo/wedding-hairstyle-preparation-in-bright-room-38530649/) | `REMOVED_FROM_PUBLIC_USAGE` |
| `32329615` | Bulat843 | Lookbook grooming | `public/media/gallery/grooming-cut-detail.webp` | [Pexels](https://www.pexels.com/photo/professional-haircut-at-modern-barbershop-32329615/) | `REMOVED_FROM_PUBLIC_USAGE` |
| `23349887` | Oleskandra Biliak | Lookbook texture | `public/media/gallery/wet-hair-texture-study.webp` | [Pexels](https://www.pexels.com/photo/a-hand-holding-wet-hair-23349887/) | `REMOVED_FROM_PUBLIC_USAGE` |

### Archived Unsplash placeholders (8; all `REMOVED_FROM_PUBLIC_USAGE`)

These were illustrative placeholders referenced through `images.unsplash.com`, without recorded creator, original asset page, license record or acquisition date. They were not verified salon content and are no longer referenced by the current public catalog.

| Former placement | Former reference | Disposition |
|---|---|---|
| Lookbook: editorial styling | `https://images.unsplash.com/photo-1526047932273-341f2a7631f9?...` | `REMOVED_FROM_PUBLIC_USAGE` |
| Lookbook: beauty editorial | `https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?...` | `REMOVED_FROM_PUBLIC_USAGE` |
| Lookbook: colour study | `https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?...` | `REMOVED_FROM_PUBLIC_USAGE` |
| Artists: hair artist placeholder | `https://images.unsplash.com/photo-1494790108377-be9c29b29330?...` | `REMOVED_FROM_PUBLIC_USAGE` |
| Artists: colour artist placeholder | `https://images.unsplash.com/photo-1500648767791-00dcc994a43e?...` | `REMOVED_FROM_PUBLIC_USAGE` |
| Artists: beauty and grooming placeholder | `https://images.unsplash.com/photo-1534528741775-53994a69daeb?...` | `REMOVED_FROM_PUBLIC_USAGE` |
| Studio: interior concept | `https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?...` | `REMOVED_FROM_PUBLIC_USAGE` |
| Studio: detail concept | `https://images.unsplash.com/photo-1560869713-7d0a29430803?...` | `REMOVED_FROM_PUBLIC_USAGE` |

### Archived Phase 4B candidate assessment (historical)

Fourteen original Pexels asset pages were reviewed on 2026-11-25. The table documents the selection decision at that time. Every selected derivative was subsequently removed from public usage and replaced with first-party artwork. A recorded platform license was never treated as proof of model/property releases, trademark permissions or endorsement rights.

| Photo | Creator as recorded | Original page | Source dimensions | Placement evaluated | Historical visual / rights review | Former decision |
|---|---|---|---:|---|---|---|
| `4066506` | Alexander Krivitskiy | [Pexels](https://www.pexels.com/photo/shallow-focus-photo-of-hair-4066506/) | 4560 × 6000 | Homepage secondary editorial image | Warm, dark hair texture and negative space; original included part of a face, excluded from the shipped crop. Model/property permissions were unverified. | Selected; later removed from public usage |
| `3356170` | Engin Akyurt | [Pexels](https://www.pexels.com/photo/person-cutting-hair-3356170/) | 6720 × 4480 | Homepage philosophy image | Scissors/comb detail; hands and client hair visible, no face in the crop. Relevant permissions were unverified. | Selected; later removed from public usage |
| `12464843` | Izzet Çakallı | [Pexels](https://www.pexels.com/photo/shaving-and-equipment-at-the-barbershop-12464843/) | 6000 × 4000 | Grooming service | Short-hair craft detail; crop excluded the barber's partial face. Client hair and hands remained visible; releases were not documented. | Selected; later removed from public usage |
| `3993442` | cottonbro studio | [Pexels](https://www.pexels.com/photo/woman-getting-a-haircut-3993442/) | 3572 × 5358 | Lookbook haircut / journal preview | Dark, close process framing with no face in the crop. Client/stylist and salon-setting permissions were unverified. | Selected; later removed from public usage |
| `29555682` | Doğan Alpaslan Demir | [Pexels](https://www.pexels.com/photo/professional-hair-coloring-session-in-salon-29555682/) | 7728 × 5152 | Lookbook colour-process / journal preview | Foil placement and hands visible; no face or legible brand in crop. Depicted a process, not a finished result. Releases/property permissions were unverified. | Selected; later removed from public usage |
| `38530649` | Luis Morales Torres | [Pexels](https://www.pexels.com/photo/wedding-hairstyle-preparation-in-bright-room-38530649/) | 3376 × 6000 | Lookbook bridal / occasion | Rear updo and stylist's hand; no face or visible logo in selected crop. Model, wardrobe and property permissions were unverified. | Selected; later removed from public usage |
| `32329615` | Bulat843 | [Pexels](https://www.pexels.com/photo/professional-haircut-at-modern-barbershop-32329615/) | 1999 × 3553 | Lookbook grooming | Tight crop showed a short haircut and stylist's hand while excluding the barber's face. Client/property releases were not documented. | Selected; later removed from public usage |
| `34602190` | Caleb Oquendo | [Pexels](https://www.pexels.com/photo/elegant-bridal-hairstyle-with-butterfly-clips-34602190/) | 3648 × 5472 | Lookbook bridal / occasion | Stylist's face visible; butterfly clips and red wardrobe were less aligned with the intended direction. Separate releases were not documented. | Rejected |
| `7752412` | Arina Krasnikova | [Pexels](https://www.pexels.com/photo/a-beautiful-woman-with-dyed-hair-7752412/) | 4000 × 2670 | Lookbook colour | Identifiable profile and saturated pink hair; model-release evidence absent and colour treatment was not a fit. | Rejected |
| `3993132` | cottonbro studio | [Pexels](https://www.pexels.com/photo/person-holding-a-stainless-steel-spoon-3993132/) | 3928 × 5892 | Homepage / service colour process | Product packaging and possible trademarks visible; same creator series as `3993442`, so only one from that series was selected. | Rejected |
| `4981476` | Maria Geller | [Pexels](https://www.pexels.com/photo/close-up-shot-of-an-applying-hair-coloring-4981476/) | 6000 × 4000 | Lookbook colour study | No face visible, but coral/red dye was unusually vivid for the intended restrained palette. Releases remained unverified. | Rejected |
| `14581433` | Trần Long | [Pexels](https://www.pexels.com/photo/hand-behind-sitting-woman-14581433/) | 5304 × 7952 | Editorial styling | Identifiable client profile and strongly coloured wardrobe dominated the frame; model-release evidence absent. | Rejected |
| `17387800` | sergio carvajal | [Pexels](https://www.pexels.com/photo/beautiful-brunette-woman-with-hands-on-face-17387800/) | 4000 × 6000 | Beauty editorial | Face-dominant makeup portrait without hair-service context; model release unverified. | Rejected |
| `9146943` | Лена Gromakova | [Pexels](https://www.pexels.com/photo/interior-of-hairdresser-saloon-9146943/) | 4032 × 3024 | Homepage / studio concept | Empty barbershop included visible `UPPERCUT` branding and branded products and could be mistaken for the salon's premises. | Rejected |

Pexels search-result thumbnails whose original asset pages returned 403 were not treated as verified candidates, downloaded or integrated. One unrelated search false-positive (`4076442`) was excluded after its official page described animal fur rather than human hair. Temporary assessment copies of rejected candidates were not retained.

### Archived candidate source-terms research (historical)

Official pages were checked on 2026-11-25. This table is a sourcing checklist, not legal advice or approval of any asset. The terms research does not change the current first-party media status.

| Source | Historical note | Asset-level checks that would still have been required |
|---|---|---|
| [Adobe Stock licensing](https://stock.adobe.com/license-terms) | License tiers and restrictions vary; editorial-only content is not a general commercial asset. | Chosen tier, creator, releases, permitted website use and applicable restrictions. |
| [Artgrid licensing](https://artgrid.io/license) | The official page returned a JavaScript loading shell in the research environment; terms could not be verified then. | Read current terms and confirm subscription, project and commercial use directly before selection. |
| [Motion Array licensing](https://motionarray.com/license/) | Member-project coverage and restrictions for editorial-use-only material were noted. | Asset restrictions, subscription/project conditions, releases and retained proof of license. |
| [Envato Elements license](https://help.elements.envato.com/hc/en-us/articles/360000628966-Envato-Elements-License) | Items are licensed for a specified project/end product; registration is required for each use. | Project registration, subscription/terms at acquisition, creator, releases and commercial-use permission. |
| [Unsplash License](https://unsplash.com/license) | A CDN URL alone does not identify the original page or resolve model, property, trademark or endorsement concerns. | Original photo page, contributor, applicable terms, commercial context and required releases. |
| [Pexels License](https://www.pexels.com/license/) | The platform license was recorded as allowing free commercial use subject to restrictions, including no implied endorsement and limits involving identifiable people/brands. | Original asset page, creator, consent/releases, trademarks, context and accurate provenance. |

Free availability is not ownership, endorsement or a substitute for a separate model/property release. No stock artist portraits, campaign video or actual-studio photographs were selected for the current public site.

---

## Registering future approved files

For each future approved asset:

1. Retain the original source or authorship record, creator name, applicable license/ownership terms, acquisition date, model/property release evidence where relevant, and owner approval.
2. Record `src`, accurate alt text, intrinsic width/height, `creator`, `sourceUrl`, `licenseUrl`, `thirdPartyRightsEvidence`, `acquisitionDate`, all `intendedPlacement` values and an explicit status in `src/config/media.ts`.
3. Use `approved-owned` only for first-party artwork with documented authorship. Use `approved-licensed` only after the applicable third-party license and relevant releases/permissions are documented. Use a pending or placeholder status when evidence is incomplete.
4. Put approved original artwork under `public/media/original/`; put approved MP4/WebM campaign files under `public/media/video/`.
5. Run `npm run audit:media` and investigate every error before changing an asset's status.
6. Keep visible disclosures accurate. Do not imply that abstract artwork is real photography, staff, clients, salon premises or a completed client result.

Do not scrape competitor sites, reuse competitor campaigns, use watermarked previews, bypass paywalls, imply that stock models are employees/customers, or purchase assets/start paid subscriptions without owner approval.

## Hero video slot

No campaign video is present or configured. Keep `NEXT_PUBLIC_LAUXIRIO_HERO_VIDEO_SRC` unset until an actual owned or appropriately licensed file exists under `public/media/video/` and its provenance and permissions are registered. See [`docs/HERO_MEDIA.md`](./docs/HERO_MEDIA.md).


## Phase 31 — Homepage Pexels editorial placeholders (2026-12-14)

The homepage now uses six Pexels CDN photographs as **temporary editorial stock placeholders**. Pexels source pages mark the images free to use, but separate model/property releases and endorsement implications have not been independently verified. Each asset is therefore registered as `licensed-review-pending` in `src/config/media.ts`; none is approved as Velvet staff, customer work, a completed result or the actual premises.

| Placement | Pexels photo ID | Creator shown by source | Source image |
|---|---:|---|---|
| Homepage hero portrait | 29991415 | Toni | [Pexels CDN image](https://images.pexels.com/photos/29991415/pexels-photo-29991415.jpeg?cs=srgb&dl=pexels-toni-29991415.jpg&fm=jpg) |
| Studio atmosphere panel | 31323301 | Harsh Vardhan | [Pexels CDN image](https://images.pexels.com/photos/31323301/pexels-photo-31323301.png?cs=srgb&dl=pexels-hvfilmz-31323301.jpg&fm=jpg) |
| Signature cut card | 9992816 | Alex Urezkov | [Pexels CDN image](https://images.pexels.com/photos/9992816/pexels-photo-9992816.jpeg?cs=srgb&dl=pexels-instasky-9992816.jpg&fm=jpg) |
| Dimensional colour card | 29189919 | SIE7E | [Pexels CDN image](https://images.pexels.com/photos/29189919/pexels-photo-29189919.jpeg?cs=srgb&dl=pexels-sie7e-29189919.jpg&fm=jpg) |
| Hair and scalp care card | 2504952 | Rene Terp | [Pexels CDN image](https://images.pexels.com/photos/2504952/pexels-photo-2504952.jpeg?cs=srgb&dl=pexels-reneterp-2504952.jpg&fm=jpg) |
| Grooming card | 10024237 | Alex Urezkov | [Pexels CDN image](https://images.pexels.com/photos/10024237/pexels-photo-10024237.jpeg?cs=srgb&dl=pexels-instasky-10024237.jpg&fm=jpg) |

License reference: [Pexels License](https://www.pexels.com/license/). Pexels permits free use under its license, subject to restrictions including misleading endorsement. A free-use label is not proof that separate model/property releases have been reviewed for this specific commercial presentation.

The page displays a visible stock-image disclosure in the hero, service cards and studio panel. Replace these with owner-approved campaign photography and actual premises images before representing the site as a photographic record of Velvet's people, services or space. No paid asset or subscription has been acquired.


## Phase 33.2 — service-menu image reuse and studio concept (2026-12-16)

The Services page now reuses four already-registered Pexels references for matching service categories: signature cutting, dimensional colour, hair/scalp care and grooming. Their existing `licensed-review-pending` status is unchanged. They remain illustrative stock photographs and must not be presented as Velvet staff, clients, completed work or endorsements. Their original creator, source page, platform license reference and release caveat remain recorded in `src/config/media.ts`.

The former homepage studio atmosphere image (Pexels photo `31323301`) has been removed from current public usage because its visible third-party salon identity could create a misleading association. It is retained in the Phase 31 historical record above only.

A new concept image is registered:

| File | Use | Provenance | Status |
|---|---|---|---|
| `public/media/campaign/studio-interior-concept.webp` | Homepage studio atmosphere panel | AI-generated specifically for Velvet's visual direction on 2026-12-16; no competitor image was used as a reference | `unverified-placeholder` |

This concept is an unbranded visual reference only. It does not depict the actual Seawoods premises, verified facilities, staff or clients. It must be replaced with owner-approved premises photography before the website presents an actual record of the salon interior.

The service menu continues to prefer owner-managed published Supabase service images when present. Otherwise it uses the existing registered illustrative photographs for matching cut, colour, care and grooming services, and retains original project artwork for categories without a suitable photograph. The visible media disclosure explains those distinctions.
