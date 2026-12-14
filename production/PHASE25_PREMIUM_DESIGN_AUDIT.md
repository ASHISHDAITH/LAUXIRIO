# Phase 25 — Premium design audit

## 1. Direction

The target is a **private contemporary salon in London or Milan** — dark
editorial luxury with warm materials — **not** a generic black-and-gold template.
The visual identity was established in Phase 19 and is retained and corrected
here; Phase 25's design work is to protect it through the scope change and fix
live defects.

## 2. What makes it read as premium

- **A deliberate dark/light section rhythm.** The homepage alternates grounds —
  hero (dark) → story (light) → services (dark) → craft (light) → lookbook (dark)
  → experts (light) → the `.standard` band (dark) → pricing (light) → the enquiry
  band (dark). The alternation is the composition; it is not one flat template.
- **One material world.** Photography is bound by a single editorial image grade
  (`--campaign-grade`); hover relaxes the grade toward the source, so a page of
  mixed images reads as one campaign.
- **Restraint.** Bronze is a detail (rules, small marks, links), never a fill.
  There are no gold gradients, no glassmorphism, no floating UI, no dashboard
  cards.
- **Editorial typography.** A serif display face paired with a refined UI sans,
  with a consistent label tier above every section heading.
- **Honest surfaces.** Every image carries its truthful disclosure ("Original
  studio artwork", "Illustrative artwork", "not photography"); the 3D scene
  carries a note that it is generated geometry, not real staff, clients or
  premises.

## 3. House rules (carried forward)

Reported as still-true and preserved: avoid generic luxury templates, gold
gradients, glassmorphism, floating elements, dashboard cards, stock-looking 3D
figures and unrelated abstract 3D. The hero's secondary visual remains a
procedurally generated WebGL sculpture of owned geometry
(`src/components/SalonHeroScene.tsx`), with the poster beneath it as the
loading/WebGL fallback. No `AnimationMixer` and no character animation is
created or claimed.

## 4. Defects found and fixed in Phase 25

Two live design defects surfaced during verification and were fixed in
`src/app/globals.css`:

### 4.1 Contrast defect on the dark enquiry band (fixed)

- **Symptom:** axe `color-contrast` (serious) on `.inquiry-composer > .eyebrow`
  inside the dark `#enquire` band — foreground `#6b5228` on background `#211b17`,
  ratio **2.32:1** (needs 4.5:1). Failed
  `tests/e2e/accessibility.spec.ts`.
- **Root cause:** `.inquiry-composer` re-declared the light tokens but **not**
  `--surface-raised`. Inside the dark `is-dark` band the unconfigured note's
  `background: var(--surface-raised)` inherited espresso (`#211b17`), so the
  dark-bronze eyebrow was painted on a dark panel.
- **Fix:** re-declare `--surface-raised: #ebe3d6` on `.inquiry-composer`, so the
  unconfigured note keeps a light panel inside the dark band.
- **Verified:** axe accessibility passes on all 12 routes.

### 4.2 Horizontal overflow on narrow phones (fixed)

- **Symptom:** `tests/e2e/smoke.spec.ts` "Responsive layout integrity" reported
  horizontal overflow of **3px at 360px** and **43px at 320px** (expected ≤ 1).
- **Root cause:** the two-column `.inquiry` grid (`grid-template-columns: .8fr
  1.2fr`, gap min 40px) could not shrink below its **343px min-content**, so on
  viewports ≤ 383px the composer's right edge overflowed.
- **Fix:** inside `@media (max-width: 700px)`, `.inquiry { grid-template-columns:
  1fr; gap: 40px; }` stacks the intro above the composer.
- **Verified:** overflow is 0 at 320/360/390/430px; the responsive suite passes on
  all nine widths.

## 5. Accessibility of the presentation

Automated axe WCAG 2.2 AA passes on all public routes after the contrast fix.
Motion respects `prefers-reduced-motion` (a global rule collapses every duration
to `0.01ms`). No axe rule was disabled and no assertion was relaxed to reach a
green run — the two defects above were fixed at the source.

## 6. Honest limits

- **Manual screen-reader, aesthetic and focus-order review remain OWNER/QA.** A
  green axe run is not a screen-reader pass.
- The imagery is original project-owned SVG artwork; it is never described as
  real photography, staff, premises or client results.
- Human aesthetic sign-off on the responsive captures
  (`PHASE25_VISUAL_REGRESSION.md`) is outstanding.
