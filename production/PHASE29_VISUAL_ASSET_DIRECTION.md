# Phase 29 — Velvet visual asset direction

## Objective

Replace the current abstract SVG concept artwork with a coherent, premium salon image system without presenting invented imagery as photographs of Velvet Salon and Spa, its premises, staff, or clients.

This phase is visual-only. It does not change APIs, Supabase, schema, enquiry behaviour, booking, customer data, or other backend functionality.

## Current state

The homepage uses:
- `/media/original/salon-interior-concept.svg` in the hero.
- `/media/original/studio-interior.svg` in the consultation section.
- Gallery records from the existing public content source for the lookbook.

The homepage itself correctly labels the first two images as concept artwork. The visual gap is that the page still lacks verified, salon-specific photography.

## Art direction

**Creative direction:** quiet luxury, editorial beauty campaign, warm natural light, tactile materials, confident negative space, human and service-led rather than generic spa stock imagery.

**Palette in photography:** warm espresso, deep brown, limestone, muted bronze, soft natural skin tones. Avoid heavy gold effects, neon colours, over-retouching, artificial skin, excessive props, and generic hotel-spa imagery.

**Image treatment:** restrained grading, natural texture, realistic hair detail, consistent white balance and contrast. Do not add text or logos inside the image files.

## Required image set

| Slot | Recommended crop | Subject | Publication rule |
|---|---:|---|---|
| Homepage hero | 16:10 landscape, 2400px wide | A real, wide salon interior or a clearly labelled editorial campaign image | A premises photo must depict the actual salon |
| Consultation | 4:5 portrait, 1600px tall | Stylist consultation with a consenting model/client, or a non-documentary editorial still | Do not imply a generated model is a real team member or client |
| Service: cut and styling | 4:5 portrait | Finished haircut with visible shape and texture | Use owned/licensed work imagery and model release |
| Service: colour | 4:5 portrait | Natural-looking colour detail | Use owned/licensed work imagery and model release |
| Service: hair and scalp care | 4:5 portrait | Care ritual/detail, no medical claims | Avoid implying treatment outcomes |
| Service: grooming | 4:5 portrait | Grooming detail | Use owned/licensed work imagery and model release |
| Bridal and occasions | 4:5 portrait | Occasion styling | Use owned/licensed work imagery and model release |
| Lookbook | 4–8 images, mix of 4:5 and 3:4 | Distinct looks, finishes, lengths and textures | Each image needs an accurate description and usage permission |
| Studio detail | 3:2 landscape | Tools, chair, wash station, materials, light and interior details | Must be the actual premises if labelled as the studio |

## Image acceptance checklist

Before any image is published:
- [ ] Source is recorded: owner-supplied, commissioned, licensed, or generated.
- [ ] Usage rights and licence terms are recorded.
- [ ] Written model/client consent is recorded when a person is identifiable.
- [ ] The caption and alt text describe what is actually visible.
- [ ] No generated or stock image is represented as the salon, its staff, its clients, or completed salon work.
- [ ] No unverified service, treatment result, award, qualification, or facility is implied.
- [ ] Image is exported in AVIF or WebP where supported, with a suitable fallback.
- [ ] Responsive sizes and focal point are checked at mobile and desktop widths.
- [ ] The page remains legible and useful if the image fails to load.

## Implementation rules

1. Keep existing image paths until approved replacements are available.
2. Do not remove the existing concept-art disclosure unless the replacement is genuinely a photograph of the named subject.
3. Use `next/image` with explicit `sizes`, meaningful alt text, and dimensions/aspect ratios appropriate to each placement.
4. Keep the hero image high priority; lazy-load below-the-fold imagery.
5. Avoid adding a large carousel or autoplay video to the homepage.
6. Preserve reduced-motion support and existing responsive breakpoints.
7. Do not add image hosting credentials, private keys, or personal data to Git.
8. Do not change backend, SEO metadata, structured data, or public business facts as part of this visual-only phase.

## Owner-supplied material needed for factual salon photography

The developer can prepare layout, image slots, responsive behaviour, and image processing without owner data. To publish factual imagery of the actual business, provide approved photographs of the premises, work, team, or models, together with permission to publish them. Do not invent the salon's real appearance or staff.

## Definition of done

- All published images have traceable sources and accurate descriptions.
- Concept artwork is either replaced with verified imagery or remains clearly disclosed.
- No generic stock or generated image is misrepresented as actual salon photography.
- Homepage and gallery pass mobile/desktop visual checks.
- Image loading does not cause layout shift or regress performance.
- Existing enquiry flow and backend integrations remain unchanged.
