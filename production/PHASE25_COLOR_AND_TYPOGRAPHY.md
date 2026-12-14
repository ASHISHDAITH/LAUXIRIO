# Phase 25 — Colour and typography

Source of truth: the two token layers in `src/app/globals.css` (a raw **palette**
block and a **semantic roles** block). New work references roles, not raw hex.

## 1. Palette (raw)

| Token | Value | Role |
|---|---|---|
| `--obsidian` | `#11110f` | Primary dark surfaces, cinematic grounds |
| `--espresso` | `#211b17` | Secondary dark sections, body text on light |
| `--limestone` | `#ded4c6` | Editorial light panels |
| `--porcelain` | `#f4efe7` | Light background |
| `--bronze` | `#9c8061` | Fine decorative accents, rules, icons |
| `--olive` | `#626456` | Restrained secondary accent |
| `--ash-stone` | `#8c857c` | Neutral supporting tone |
| `--charcoal` | `#0c0c0a` | Deepest ink |
| `--line` | `rgba(33,27,23,.14)` | Hairline border on light |

Legacy names survive as aliases so existing rules re-skin without churn:
`--ivory`→porcelain, `--gold`→bronze, `--beige`→limestone, `--stone`→ash-stone,
`--sage`→olive; `--rose` is a reserved muted clay `#a98d7a`.

## 2. Semantic roles

| Token | Maps to | Use |
|---|---|---|
| `--surface` | porcelain | Default page background |
| `--surface-raised` | `#ebe3d6` | Section wash |
| `--surface-sunken` | limestone | Deeper wash |
| `--surface-inverse` | espresso | Dark sections, footer |
| `--surface-deep` | obsidian | Hero stage backdrop |
| `--text` | espresso | Body text on light |
| `--text-muted` | `rgba(33,27,23,.68)` | Supporting paragraphs |
| `--text-subtle` | `rgba(33,27,23,.56)` | Captions, meta |
| `--text-inverse` | porcelain | Text on dark |
| `--accent` | bronze | Accents, rules, links |
| `--accent-ink` | `#6b5228` | Small accent text on **light** (AA) |
| `--accent-display` | `#866337` | Large display `<em>` accent on light |
| `--border` | `--line` | Default hairline |
| `--border-inverse` | `rgba(244,239,231,.16)` | Hairline on dark |

## 3. Surface-split accent (why it matters for AA)

A single bronze cannot be AA-legible as both large display text and small label
text on the same surface, so accent text is **surface-split**:

- On **light** surfaces: `--accent-ink #6b5228` for small text and
  `--accent-display #866337` for large display `<em>`.
- Inside **`.is-dark`**: `--accent-ink` flips to `#c8a878` (and `--focus-ring`
  follows), so labels stay legible on dark grounds.

## 4. The `.is-dark` inversion layer

One class re-skins a whole section — services, lookbook, the `.standard` band,
the enquiry band, and every `.inner-hero` — by swapping surfaces, text, line and
accent tokens, plus a small set of hover/active adjustments inversion alone
cannot express. Re-skin a section with the class rather than duplicating rules.

**Caveat (a real Phase 25 defect):** a **light** component placed inside a dark
section must re-declare its local tokens. `.inquiry-composer` did not re-declare
`--surface-raised`, so its unconfigured note inherited espresso (`#211b17`) and
painted dark ink on a dark panel. The fix re-declares
`--surface-raised: #ebe3d6` on `.inquiry-composer`. See
`PHASE25_PREMIUM_DESIGN_AUDIT.md` §4.1.

## 5. Typography

Families: **Cormorant Garamond** (editorial display, `--font-cormorant`, weights
400/500/600) and **DM Sans** (interface/supporting, `--font-dm-sans`), both
loaded via `next/font/google` in `src/app/layout.tsx` (self-hosted, no runtime
request to Google).

| Token | Value | Use |
|---|---|---|
| `--text-label` | `10px` | Tracked uppercase eyebrow labels |
| `--text-micro` | `11px` | Buttons, nav, meta |
| `--text-caption` | `12px` | Captions |
| `--text-body` | `14px` | Body copy |
| `--text-body-lg` | `15px` | Article body |
| `--text-lead` | `clamp(19px,1.55vw,23px)` | Hero / section lead |
| `--text-h3` | `clamp(30px,3vw,38px)` | Card headings |
| `--text-h2` | `clamp(46px,6vw,92px)` | Section headings |
| `--text-display` | `clamp(70px,9vw,148px)` | Hero and inner-hero display |

Display type runs tight (`line-height: .82–1.05`, `letter-spacing: -.045em`).
A single base `.eyebrow` rule (`10px` / 500 / `.2em` uppercase, `--accent-ink`)
is the shared label tier above every section heading; only `.hero` and
`.inner-hero` override it.

## 6. Spacing, radii and elevation

- **Spacing:** 4px base — `--space-1..10` (4/8/12/16/24/32/48/64/96/128). Section
  gutters `clamp(24px, 7vw, 110px)`; content reflows at **980 / 820 / 700 / 380px**.
- **Radii:** square by default (`--radius-none`); circles reserved for icon
  controls (round links, lightbox nav, marks).
- **Elevation:** hairline borders over heavy shadows; section surfaces are
  separated by `--border`, not shadow.

## 7. Photographic grade

One shared grade binds mixed media into a single campaign —
`--campaign-grade` (`grayscale(.2) sepia(.14) saturate(.82) contrast(1.04)`),
relaxing on hover. The grade never implies media approval; rights are tracked
separately.

## 8. Contrast verification

Accent text on light and dark surfaces was tuned for **WCAG AA**. The only
remaining violation found this phase was the dark-band composer eyebrow
(§4 of the design audit), now fixed; axe passes on all public routes.
