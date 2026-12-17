# Salon design system

Source of truth: the base token layers in `src/app/globals.css`, with the current
premium editorial presentation overrides in `src/app/premium.css`. The base
stylesheet owns the semantic palette; the final layer establishes the active
page composition, shared spacing and responsive layout. New work should reuse
the existing semantic roles rather than adding unrelated per-component colours.

Related: `docs/DESIGN_SYSTEM.md` (direction note), `docs/SALON_MOTION_SYSTEM.md`
(motion), `docs/HERO_MEDIA.md` (hero media), `ASSET_REGISTER.md` (media rights).

## Current active frontend layer

- `src/app/premium.css` is imported after `globals.css` and establishes the current shared premium editorial layout, navigation, service cards, lookbook, artist preview, studio feature, footer and responsive breakpoints.
- The runtime photo registry is `src/config/media.ts`; it maps service, gallery, artist and studio roles to raster Pexels references. These images remain rights-review-pending and visibly disclosed.
- No public page image placement should use `public/media/original/*.svg`. Next Image SVG serving is disabled in `next.config.ts`.

## 1. Direction

Dark editorial luxury (Phase 19): warm obsidian and espresso grounds, warm
limestone and porcelain light surfaces, and antique bronze as a restrained detail
rather than a dominant colour. Aim: a private contemporary salon in London or
Milan — not a generic gold-and-black template. Reference sites inform hierarchy
and usability only — no competitor identity, copy or imagery is reproduced.
Full rationale: `production/PHASE19_DESIGN_DIRECTION.md`.

## 2. Colour — palette (raw)

| Token | Value | Role |
|---|---|---|
| `--obsidian` | `#11110f` | Primary dark surfaces + cinematic grounds |
| `--espresso` | `#211b17` | Secondary dark sections + body text on light |
| `--limestone` | `#ded4c6` | Editorial light panels |
| `--porcelain` | `#f4efe7` | Light background and contrast |
| `--bronze` | `#9c8061` | Fine decorative accents, lines, icons |
| `--olive` | `#626456` | Restrained secondary accent |
| `--ash-stone` | `#8c857c` | Neutral supporting tone |
| `--charcoal` | `#0c0c0a` | Deepest ink (deeper than obsidian) |
| `--line` | `rgba(33,27,23,.14)` | Hairline borders on light |

Legacy names survive as aliases so existing rules re-skin without churn:
`--ivory`→porcelain, `--gold`→bronze, `--beige`→limestone, `--stone`→ash-stone,
`--sage`→olive; `--rose` is a reserved muted clay `#a98d7a`.

## 3. Colour — semantic roles

| Token | Maps to | Use |
|---|---|---|
| `--surface` | `--porcelain` | Default page background |
| `--surface-raised` | `#ebe3d6` | Section wash (services, enquiry composer) |
| `--surface-sunken` | `--limestone` | Deeper wash |
| `--surface-inverse` | `--espresso` | Dark sections, footer |
| `--surface-deep` | `--obsidian` | Hero stage backdrop |
| `--text` | `--espresso` | Body text on light |
| `--text-muted` | `rgba(33,27,23,.68)` | Supporting paragraphs |
| `--text-subtle` | `rgba(33,27,23,.56)` | Captions, meta |
| `--text-inverse` | `--porcelain` | Text on dark |
| `--text-inverse-muted` | `rgba(244,239,231,.72)` | Copy on dark |
| `--text-inverse-subtle` | `rgba(244,239,231,.5)` | Meta on dark |
| `--accent` | `--bronze` | Accents, rules, links |
| `--accent-strong` | `#8a6f50` | Deeper bronze (AA on light) |
| `--accent-ink` | `#6b5228` | Small accent text on light (AA) |
| `--accent-display` | `#866337` | Large display `<em>` accent on light |
| `--accent-soft` | `rgba(156,128,97,.16)` | Accent tint fills |
| `--accent-contrast` | `--charcoal` | Text on an accent fill |
| `--border` | `--line` | Default hairline |
| `--border-strong` | `rgba(33,27,23,.28)` | Emphasised divider |
| `--border-inverse` | `rgba(244,239,231,.16)` | Hairline on dark |

> Inside an **`.is-dark`** section the layer inverts automatically: surfaces,
> text, `--line`/`--border`, and the accents flip to their dark-surface values
> (`--accent-ink` `#c8a878`, `--focus-ring` `#c8a878`). Use the class rather than
> duplicating rules. A genuinely light component inside a dark section (e.g. the
> enquiry composer) must re-declare its local tokens.

## 4. Interactive states

| State | Token | Notes |
|---|---|---|
| Default | `--interactive` (`--espresso`) | Solid control fill |
| Hover | `--interactive-hover` (`#322a24`) | Inverted / lifted controls |
| Active | `--interactive-active` (`--charcoal`) | Pressed |
| Focus | `--focus-ring` (`--bronze`, `#c8a878` on dark), `--focus-ring-width` `2px`, `--focus-ring-offset` `3px` | `:focus-visible` only |

Accent buttons invert on hover (`--accent` fill → transparent with `--text-inverse`
label, lifted by `--hover-lift`). Links underline with a `--border` rule that
darkens to `--text` on hover.

## 5. Elevation

| Token | Use |
|---|---|
| `--shadow-sm` | Resting subtle lift |
| `--shadow-md` | Floating panels |
| `--shadow-lg` | Lightbox / modal depth |
| `--shadow-hairline` | Crisp 1px edge without a border |

The house style favours hairline borders over heavy shadows. Section surfaces are
separated by `--border`, not shadow.

## 6. Radii

| Token | Value | Use |
|---|---|---|
| `--radius-none` | `0` | Default — buttons, cards, images |
| `--radius-sm` | `2px` | Micro rounding |
| `--radius-md` | `6px` | Rare |
| `--radius-pill` | `999px` | Pills |
| `--radius-round` | `50%` | Circular controls, marks |

Square is the default. Circles are reserved for icon controls (round links,
lightbox nav, testimonial controls, confirmation mark).

## 7. Spacing scale

4px base: `--space-1` 4 · `--space-2` 8 · `--space-3` 12 · `--space-4` 16 ·
`--space-5` 24 · `--space-6` 32 · `--space-7` 48 · `--space-8` 64 ·
`--space-9` 96 · `--space-10` 128.

Section gutters use `clamp(24px, 7vw, 110px)`; content reflows at 980px, 820px,
700px and 380px breakpoints.

## 8. Typography

Families: **Cormorant Garamond** for editorial display (`--font-cormorant`),
**DM Sans** for interface and supporting copy (`--font-dm-sans`).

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

Display type runs tight: `line-height: .82–1.05`, `letter-spacing: -.045em`.
Eyebrow labels run `letter-spacing: .14–.22em` and uppercase. A single base
`.eyebrow` rule (10px / 500 / .2em uppercase, `--accent-ink`) is the shared label
tier for every section; only `.hero` and `.inner-hero` override it.

## 9. Photographic grade

One shared grade keeps mixed stock and placeholder media reading as a single
campaign — `--campaign-grade` (`grayscale(.2) sepia(.14) saturate(.82)
contrast(1.04)`). Hover relaxes to `--campaign-grade-hover`
(`grayscale(0) sepia(.05) saturate(.94) contrast(1.03)`). Media rights are
tracked separately in `ASSET_REGISTER.md`; the grade never implies approval.

## 10. Usage rules

- Reference semantic roles for new colour; add to the palette block only when a
  genuinely new colour enters the campaign.
- Default to `--radius-none` and hairline `--border`; reach for shadows rarely.
- Never encode approval status in styling — pending-rights media stays disclosed.
- All interactive controls must expose a `--focus-ring` `:focus-visible` state.
