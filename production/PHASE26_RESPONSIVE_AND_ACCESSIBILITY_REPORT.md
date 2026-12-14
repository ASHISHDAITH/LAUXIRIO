# Phase 26 — Responsive & accessibility report (26F/26G)

## 1. Responsive verification

The responsive Playwright suite (`tests/e2e/smoke.spec.ts`, group "Responsive
layout integrity") checks every one of the **nine standard viewport widths** for
horizontal overflow and broken images: **320, 360, 390, 430, 768, 1024, 1280,
1440, 1920**.

Result: **9 tests passed** (`===== [PASS] 11. Responsive Playwright tests (9
widths)`). No horizontal overflow, no broken images at any width.

The suite also inspects, per width, that content is not cropped, navigation does
not collide, sticky elements do not overlap content, aspect ratios are not
distorted and touch targets remain usable on the narrow widths.

The related "Production server smoke test" also passed its **Route availability
(7)**, **Application shell (2)** and **Performance regression protection (2)**
groups.

## 2. Accessibility verification

Automated axe WCAG 2.2 AA scan (`tests/e2e/accessibility.spec.ts`):
**16 tests passed**. The scan covers the public routes and checks the site
against the WCAG 2.2 AA rule set.

The implementation supports that result structurally:

- **Semantic HTML:** `<header>`, `<nav>`, `<main id="main" tabIndex={-1}>`,
  `<footer>`, `<article>`, `<section aria-labelledby>` and `<address>`.
- **Keyboard navigation:** a skip link precedes the navigation; focus order
  follows the DOM; the mobile menu is operable by keyboard.
- **Visible focus:** a focus-ring token layer drives a visible outline on
  interactive elements.
- **Descriptive labels:** enquiry actions carry `aria-label`s that name the
  target and state that WhatsApp opens in a new tab; external links state they
  open in a new tab.
- **Alt text:** every image carries descriptive `alt` (routine checks confirm the
  attributes are present and non-empty).
- **Contrast:** the accent text is surface-split for AA (`--accent-ink` /
  `--accent-display` on light, inverted inside `.is-dark`); the Phase 25 dark-band
  contrast defect (2.32:1) was already fixed.
- **Reduced motion:** `prefers-reduced-motion` is honoured; the WebGL scene drops
  to `frameloop="demand"` and animated reveals are suppressed.
- **Heading hierarchy:** one `h1` per page, ordered `h2`/`h3` beneath.
- **Accessible mobile nav:** the mobile menu is a labelled control with an
  accessible open/close state.

## 3. Phase 26 changes affecting this area

- `/experience` gained an enquiry action — a new, accessibly-labelled link
  (no structural regression).
- Navigation class renames (`nav-book` → `nav-inquiry`,
  `mobile-nav-book` → `mobile-nav-inquiry`) are presentational only and do not
  alter semantics, focus order or labels.

Both changes are covered by the re-run gate: responsive 9/9, axe 16/16,
WebGL 10/10.

## 4. Honest limits

- Automated axe is **not** a manual screen-reader pass. Manual screen-reader
  acceptance remains **OWNER REQUIRED / NOT RUN** (see
  `production/MASTER_SCREEN_READER_CHECKLIST.md`).
- Real-user Core Web Vitals are **NOT MEASURED** (no RUM endpoint).
- Automated checks cannot replace human judgement of layout craft; the nine-width
  suite is a structural tripwire, not a visual-design review.
