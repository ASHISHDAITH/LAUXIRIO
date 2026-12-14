# Phase 26 — Premium design direction (26B)

The art direction was set in Phase 19/25 and retained. Phase 26's design work was
**surgical**: close the specific gaps that made parts of the site read as
unfinished or inconsistent, without re-skinning a coherent system or inventing
content. This report records the direction the site implements.

## 1. Art direction

Dark editorial luxury. Warm off-white porcelain surfaces for reading, deep
obsidian/espresso bands for emphasis, antique bronze accents, Cormorant Garamond
for editorial display and DM Sans for UI. One campaign image grade
(`--campaign-grade`) binds mixed media into a single look. No gold gradients, no
glassmorphism, no floating dashboard cards, no generic template furniture.

## 2. Colour system

Raw palette: obsidian `#11110f`, espresso `#211b17`, limestone `#ded4c6`,
porcelain `#f4efe7`, antique bronze `#9c8061`, muted olive `#626456`, ash stone
`#8c857c`.

A **role-based semantic token layer** (surfaces, text, accent/interactive,
borders, focus rings, shadows, radii, `--space-1..10`, `--text-*`) sits alongside
the palette so new work references roles, not hex. Accent text is surface-split
for AA: `--accent-ink #6b5228` / `--accent-display #866337` on light, inverted to
`--accent-ink #c8a878` inside `.is-dark`.

## 3. Typography hierarchy

- `.eyebrow` label tier (10px / .2em uppercase) above section headings, so every
  section has a consistent label.
- Display serif for hero/inner-hero and section headings; DM Sans for body/UI.
- Fluid type scale (`--text-*`) with deliberate line-height and measure limits.

## 4. Inversion layer

The `.is-dark` token-inversion layer re-skins whole sections — the services and
lookbook bands, the `.standard` band, the dark enquiry band and every
`.inner-hero` — by swapping surface/text/line/accent tokens plus a small set of
hover/active adjustments inversion alone cannot express. Phase 26 corrected the
**documentation** of this layer, which still called it a "booking" band.

## 5. Composition & whitespace

Section rhythm is driven by `--space-*`; alternating light/dark bands create
cadence; asymmetric editorial grids carry the story/studio blocks. The Phase 25
layout pass already removed the large empty areas, unbalanced columns and
inconsistent card heights; Phase 26 introduced no new spacing scale.

## 6. Homepage journey (target and delivered order)

hero → primary WhatsApp action → intro → services → lookbook → experience /
journal → dark enquiry band → footer. Every step ends in a WhatsApp path.

## 7. Motion

Motion tokens (`--dur-*`, `--ease-*`, `--stagger-step`, `--reveal-distance`,
`--hover-*`) drive consistent timing. Animation is restrained and honours
`prefers-reduced-motion`; the WebGL hero falls to `frameloop="demand"` under
reduced motion and publishes a static fallback when WebGL is unavailable.

## 8. Media constraint (honoured)

All public media is original project-owned artwork; illustrations are labelled as
illustrative and are never presented as real photography of the salon, the team
or customers. Asset gaps (verified interior photography, team photography) are
recorded as owner dependencies rather than filled with stock or fabricated
imagery.

## 9. What Phase 26 changed

See `PHASE26_COMPONENT_AND_LAYOUT_IMPLEMENTATION.md`. In short: booking-era class
names retired (no visual change intended — the button already rendered as a
WhatsApp action), and a missing enquiry action added to `/experience` so that
page matches the rest of the site's journey.
