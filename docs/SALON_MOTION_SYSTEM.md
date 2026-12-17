# Salon motion system

Source of truth: the motion tokens in the second `:root` block of
`src/app/globals.css`. Related: `docs/SALON_DESIGN_SYSTEM.md`.

Principle: motion is **restrained, linear-editorial and purpose-led**. It
supports reading order and feedback; it never performs for its own sake. Every
movement below states what it communicates. Anything that cannot state a purpose
is not added.

## 1. Motion tokens

| Category | Token | Value |
|---|---|---|
| Duration | `--dur-instant` | `80ms` |
| Duration | `--dur-fast` | `180ms` |
| Duration | `--dur-base` | `280ms` |
| Duration | `--dur-slow` | `480ms` |
| Duration | `--dur-reveal` | `900ms` |
| Easing | `--ease-standard` | `cubic-bezier(.4,0,.2,1)` |
| Easing | `--ease-entrance` | `cubic-bezier(.2,.7,.2,1)` |
| Easing | `--ease-exit` | `cubic-bezier(.4,0,1,1)` |
| Easing | `--ease-editorial` | `cubic-bezier(.22,.61,.24,1)` |
| Stagger | `--stagger-step` | `70ms` |
| Distance | `--reveal-distance` | `22px` |
| Distance | `--hover-lift` | `2px` |
| Scale | `--hover-scale` | `1.03` |

**Duration guidance.** `instant/fast` for control feedback (hover, focus,
press); `base` for surface transitions (nav collapse, tab activation); `slow`
for image zooms and major surfaces; `reveal` for entrances of significant copy.
`entrance` eases out (arrive soft), `exit` eases in (leave decisively),
`standard` is the neutral default, `editorial` is the house curve for display
motion.

**Page transitions.** No animated route transition is implemented. App Router
navigation swaps content instantly; the preloader (movement 1) is the sole
entry transition. This is deliberate — an animated route change would delay the
first paint of real content. Tokens are defined should a transition ever be
justified.

**Scroll behaviour.** `html { scroll-behavior: smooth }` for anchor jumps; it is
forced back to `auto` under reduced motion. No scroll-jacking, no scroll-pinned
sections, no scroll-driven animation beyond the hero's own in-canvas motion.

## 2. The ten purposeful movements

### 1 — Preloader hand-off
`.preloader` holds the brand over the hero, sweeps `loadingLine` across the
accent rule, then exits (`preloaderExit`) at 850ms. **Purpose:** cover the
initial paint and hand off to the hero without a flash. It is `pointer-events:
none` and self-terminating; it never blocks interaction.

### 2 — Hero copy entrance
`.hero-content` runs `heroContentIn` (.9s, `--ease-entrance`, 120ms delay);
eyebrow, display line, lead and actions arrive as one unit. **Purpose:** establish
reading order — the eye lands on the headline first.

### 3 — Hero scene entrance
`.hero-scene-layer` runs `heroVisualIn` (1.2s, 220ms delay) with a fade-and-rise.
**Purpose:** let the sculpture resolve *after* the copy, so the type is never
competed with.

### 4 — Scroll-collapse navigation
`.nav-wrap` transitions height, background, colour and border over .35s when
`.scrolled` (scrollY > 40). **Purpose:** turn a transparent overlay into a
readable solid surface once it detaches from the hero; communicates "you have
left the cover."

### 5 — Accent action hover
`.primary-button` / `.nav-inquiry` invert from an `--accent` fill to transparent,
swap label to `--text-inverse`, and lift by `translateY(-2px)` over .25–.3s.
**Purpose:** confirm the primary action is interactive; the lift is the press
affordance.

### 6 — Text link hover
`.text-link` and directory links darken their bottom border toward `--text`.
**Purpose:** underline links signal "this navigates"; the darkening confirms
hover without movement noise.

### 7 — Editorial image grade hover
Service rows, gallery items, expert cards and journal cards relax
`--campaign-grade` → `--campaign-grade-hover` and scale the image (`--hover-scale`,
~1.02–1.04) over .4–.6s. **Purpose:** reveal the true photograph on intent — the
shared grade presents a unified campaign until the viewer focuses an image.

### 8 — Segmented control activation
`.service-tabs button.active` and `.filters button.active` swap to an
`--espresso` fill / accent underline over .25s. **Purpose:** show which category
is currently filtering the content beneath it.

### 9 — Circular control hover
`.round-link`, `.lightbox-nav` and testimonial controls fill to `--interactive`
and invert their icon over .25s. **Purpose:** uniform feedback for the round icon
controls used across services, gallery and testimonials.

### 10 — 3D hero motion
In-canvas, desktop-forward, driven only by `useFrame` (no React state in the
frame loop, no per-frame geometry work):

- **Turntable** — the sculpture group rotates `rotation.y` at 0.1 rad/s.
- **Shell counter-drift** — each of the three shells counter-rotates on `y`/`x`
  against the turntable (`sin(t·0.28+phase)·0.02`), so the mass breathes.
- **Vertical float** — the group bobs `position.y` by ±0.02.
- **Ambient dust** — a points field sways `rotation.y` by ±0.02.
- **Camera parallax** — `CameraRig` eases the camera toward the pointer
  (0.42 / 0.22 range, damped). Listener is window-level so the scene layer stays
  `pointer-events: none`.
- **Light modulation** — the warm key and bronze point lights vary intensity on
  slow sine/cosine (±2.4 / ±1.6). Restrained: never a flicker.
- **Fallback breathe** — the CSS fallback sculpture runs `breathe` (3.4s) while
  WebGL composes or is unavailable.

**Purpose:** present the sculpture as a living campaign object and confirm the
canvas is alive — without implying hair physics or a rigged character (there is
neither).

## 3. Reduced motion

`prefers-reduced-motion: reduce` collapses all motion tokens (`display: none`-
equivalent durations) via the `:root` override, forces `scroll-behavior: auto`,
and globally caps animation/transition duration. In the 3D scene, `reducedMotion`
sets the canvas `frameloop` to `"demand"` and every `useFrame` guard returns
early, so the sculpture renders a single still frame. **No movement survives
reduced motion.**

## 4. Rules

- Animate `transform` and `opacity`; avoid animating layout properties.
- One entrance per section, not per element; no paragraph-by-paragraph reveal.
- Never force scroll-jacking or hijack the scrollbar.
- No autoplaying audio, ever.
- Every animation must be inert under `prefers-reduced-motion`.
- Feedback (hover/focus/press) uses `instant`–`base`; entrances use `slow`–`reveal`.
- Do not add a movement without stating what it communicates.
