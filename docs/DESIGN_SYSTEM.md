# Design system

## Direction

Original Lauxirio direction: dark editorial luxury, architectural restraint, warm ivory content surfaces, tactile typography and a single champagne accent. Reference sites inform general usability and hierarchy only; no competitor identity, copy or imagery is reproduced.

## Core tokens

| Token | Value | Use |
|---|---|---|
| Obsidian | `#0B0B0B` | Deep scene backdrop and contrast |
| Graphite | `#171717` | Primary dark surface and text |
| Warm ivory | `#F4F0E8` | Main page surface |
| Champagne | `#B79A72` | Accent, actions and fine rules |
| Muted stone | `#8C8982` | Supporting text |

The existing stylesheet retains additional contextual rose, sage and sand values for section variation; use them sparingly.

## Type and layout

- Cormorant Garamond for editorial display; DM Sans for interface and supporting copy.
- Large editorial headlines, compact tracked eyebrow labels and clear body line-height.
- Wide section gutters scale with viewport; content is reflowed at tablet and mobile breakpoints.
- Persistent desktop navigation becomes a solid surface after scrolling; mobile uses a keyboard-dismissable menu.
- The primary menu prioritizes Services, Lookbook, Artists, Studio and Journal, with WhatsApp enquiry as the distinct action.
- Cards and imagery maintain restrained borders, overlays and hover motion.
- Services and lookbook use editorial category filters; avoid presenting concept images as verified client work.

## Interaction and accessibility

- Service and gallery filters are keyboard-operable buttons with `aria-pressed`.
- Gallery lightbox supports Escape, arrow-key navigation, a focus loop, previous/next controls and touch swipes.
- Image descriptions identify unverified placeholders; visible disclosures remain until approved media is supplied.
- The 3D canvas is decorative; it is not rendered on small screens or when reduced motion/WebGL limitations are detected. A CSS sculpture fallback is shown.
- Enquiry controls expose only the WhatsApp click-to-chat and `/contact` fallback states; the site does not show live availability, schedule selection or appointment confirmations.
- Respect `prefers-reduced-motion` CSS and use animation only for progressive enhancement.


## Phase 32 finishing layer

The complete-experience refinement adds shared content gutters, a consistent max-width rhythm, refined sticky navigation, stronger keyboard focus, measured hover/press feedback, editorial homepage type sizing, image-frame hover behavior, clearer service-row reflow, contact/journal/footer spacing and reduced-motion overrides. New page-level work should reuse these tokens and avoid adding competing component-specific scales.
