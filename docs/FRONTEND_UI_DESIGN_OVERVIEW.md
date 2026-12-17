# Velvet Salon and Spa (`LAUXIRIO`) — Complete Frontend UI, Buttons & Layout Overview

> **Purpose:** Copy-pasteable frontend specification for UI/UX layout enhancement in Claude or other design tools. Every route, color token, typography rule, section, button, interactive option, 3D scene, and animation below reflects the actual current codebase.

---

## 1. Brand & Strict Guardrails

- **Brand Name:** Velvet Salon and Spa
- **Location:** Shop No. 4, Krishna Changa Naik Marg, Seawoods West, Sector 44A, Seawoods, Navi Mumbai, Maharashtra 400706, India (`src/config/business.ts`)
- **Business Model:** Marketing website only (no online booking engine, no cart/checkout, no `/admin` portal). `/booking` permanently redirects to `/contact`.
- **Conversion Channel:** WhatsApp click-to-chat (`https://wa.me/<digits>?text=...`) when configured; otherwise displays an honest `"WhatsApp not configured"` / `"Contact the salon"` fallback linking to `/contact`.
- **Strict Rules for Redesign:**
  - Preserve all existing routes, navigation links, and verified business address.
  - **Never** invent service prices, durations, opening hours, phone numbers, emails, staff names, or customer reviews.
  - **Preserve** visible image disclosures (`"Pexels stock · not a Velvet team member or client"`, `"AI-generated interior concept · not the actual Seawoods premises"`, `"Original digital sculpture"`, `"Illustrative editorial photography"`).
  - Keep **Cloudflare Workers** (`wrangler.jsonc`) as the hosting target; do not add Vercel references.

---

## 2. Design System (Colors, Typography & Tokens)

Defined in `src/app/globals.css` and `docs/SALON_DESIGN_SYSTEM.md`:

### Color Palette
| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| `--obsidian` | `#11110f` | Primary dark grounds, hero stage, dark editorial sections |
| `--espresso` | `#211b17` | Secondary dark surfaces, footer, primary text on light surfaces |
| `--limestone` | `#ded4c6` | Warm light editorial panels (FAQ panel, raised cards) |
| `--porcelain` | `#f4efe7` | Default light background, inverse text on dark |
| `--bronze` / `--vh-champagne` | `#9c8061` / `#c8a878` | Restraint accents, `<em>` display italics, hairline icons, 3D strands |
| `--olive` | `#626456` | Restrained secondary accent |
| `--ash-stone` | `#8c857c` | Muted metadata and supporting captions |
| `--charcoal` | `#0c0c0a` | Deepest ink / active pressed states |

### Typography
- **Display Serif:** `Cormorant Garamond` (`--font-cormorant`, weights `400`, `500`, `600`) — tight tracking (`-0.045em` to `-0.06em`), italic `<em>` phrases highlighted in champagne/bronze.
- **UI & Body Sans:** `DM Sans` (`--font-dm-sans`) — uppercase tracked eyebrows/kickers (`9px–11px`, `0.13em–0.2em` letter-spacing) and clean `13px–15px` body copy.
- **Surface Style:** Hairline `1px` borders (`--line`), sharp/minimal radii (`--radius-none` default), zero heavy drop shadows or generic neon/gold gradients.

---

## 3. Global Chrome, Header, Footer & Motion

### Header (`src/components/SiteChrome.tsx`)
- **Skip Link:** `Skip to content` (`href="#main"`), hidden offscreen until keyboard focus.
- **Brand Link:** `Velvet Salon and Spa` (`href="/"`).
- **Primary Navigation (`6` links):**
  1. `About` → `/about`
  2. `Services` → `/services`
  3. `Lookbook` → `/gallery`
  4. `Artists` → `/artists`
  5. `Studio` → `/experience`
  6. `Journal` → `/journal`
- **Primary Header CTA (`WhatsAppInquiry`):**
  - If WhatsApp number is configured: `Enquire on WhatsApp` (opens `wa.me` in new tab).
  - If unconfigured (`hideWhenUnconfigured` fallback): `Contact the salon` → `/contact`.
- **Mobile Menu Toggle (`.menu-button`):** Hamburger / Close (`X`) icon button opening the full-width mobile drawer (`#primary-navigation`) with the 6 nav links + mobile CTA.

### Footer (`src/components/SiteChrome.tsx`)
- **Column 1 (Brand & Nav):** `Velvet Salon and Spa`, `"Ladies’ hair and beauty in Seawoods."`, and the 6 navigation links.
- **Column 2 (Studio):** Confirmed Seawoods address + `Get Directions` external link (Google Maps address search).
- **Column 3 (Enquiries):** `Contact the salon` / WhatsApp link + privacy link.
- **Column 4 (Hours):** Displays published hours if configured, or `"Schedule details will be published after verification."`
- **Mobile Sticky Bar (`MobileInquiryBar.tsx`):** Bottom sticky action bar on mobile viewports for quick enquiry/contact access.

### Global Motion (`src/components/VelvetMotionProvider.tsx`)
- **Lenis Smooth Scroll:** Synced with `gsap.ticker` and `ScrollTrigger.update`; resets scroll to `y = 0` on route transitions and smoothly scrolls in-page `#anchor` links.
- **Heading Reveals:** Below-the-fold `h2` headings split by `<br>` lines and reveal upward (`power3.out`, `0.95s`, `stagger: 0.11`).
- **Accessibility:** Automatically disabled when `prefers-reduced-motion: reduce` is active.

---

## 4. Complete Homepage (`/`) Layout & Buttons (`src/app/page.tsx`)

| Section | Layout & Visuals | Buttons, Links & Interactive Options |
| :--- | :--- | :--- |
| **1. Hero (`.vh-hero`)** | Dark obsidian split layout: left editorial copy (`z-index: 2`), right full-bleed portrait (`media.hero.campaignPortrait`) + thin gold 3D silk hair strands (`HeroStrands.tsx`, `next/dynamic` `ssr: false`, pointer-reactive, `pointer-events: none`). | • `Enquire on WhatsApp` / fallback `Contact the salon` (`/contact`)<br>• `Explore the menu ↗` (`/services`)<br>• `Discover the menu ↓` (`#vh-menu` smooth scroll) |
| **2. Service Strip (`.vh-service-band`)** | Dark espresso horizontal band with seamless slow `36s` CSS marquee (`Cut & styling · Colour · Hair & scalp care · Bridal styling · Personal consultation`), paused on hover, static on reduced motion. | Non-interactive category ticker |
| **3. Featured Menu (`.vh-menu`)** | Dark/contrast editorial grid with 4 tall portrait service cards (`Signature cut`, `Dimensional colour`, `Hair & scalp ritual`, `Bridal & occasion beauty`) + 2 secondary horizontal rows (`Bridal & occasion beauty`, `Personal consultation`). Cards have `±6deg` 3D tilt, radial sheen, staggered entrance, and image parallax (`ServiceGridMotion.tsx`). | • `View the full service menu ↗` (`/services`)<br>• Card image link → `/services`<br>• Card footer: `Enquire` (WhatsApp) / `Contact` (`/contact`) + `Service details ↗` (`/services`)<br>• Secondary rows → `/services` |
| **4. 3D Sculpture (`.vh-craft`)** | 2-column dark section: left framed procedural 3D hair sculpture (`HeroScene.tsx` → `SalonHeroScene.tsx`), right editorial copy (`"Made of movement."`). Pinned on desktop (`> 820px`) via `CraftSectionMotion.tsx`; scrolling scrubs rotation and morphs shell spread/twist through `01 — 03 · Straight` → `02 — 03 · Wavy` → `03 — 03 · Curled`. | • `Explore the service menu →` (`/services`) |
| **5. Studio Experience (`.vh-studio`)** | 2-column dark section: left architectural walnut-and-brass salon interior concept (`public/media/campaign/studio-interior-concept.jpg`) with `StudioImageReveal` `clip-path` mask reveal + slow zoom; right copy (`"A visit that begins with a conversation."`). | • `Explore the experience ↗` (`/experience`) |
| **6. Seawoods & FAQ (`.vh-visit`)** | Warm porcelain (`#f4efe7`) 2-column section: left confirmed Seawoods address (`"Seawoods, this way."`), right limestone FAQ card (`VisitFaqPanel.tsx`) with smooth GSAP accordion open/close on 3 `<details>` items. | • `Search this address in Google Maps ↗` (external)<br>• 3 interactive FAQ `<summary>` toggles (`Where is Velvet Salon and Spa?`, `How do I ask about a service?`, `Are service prices and timings listed?`)<br>• `Contact the studio ↗` (`/contact`) |
| **7. Final CTA (`.vh-final`)** | Full-width dark obsidian closing callout (`"Start with a conversation."`) with subtle ambient warm gold 3D particles (`FinalParticles.tsx`). | • `Start a WhatsApp enquiry` / fallback `Contact the salon` (`/contact`)<br>• `View the service menu ↗` (`/services`) |

---

## 5. Inner Pages & Interactive Options (`src/app/[slug]/page.tsx`)

All inner pages share `InnerHero.tsx` (priority hero image + subtle `FinalParticles` 3D ambient layer + eyebrow, `h1`, description, and disclosure) and GSAP card stagger animations:

| Route | Hero Image | Page Content & Interactive Controls |
| :--- | :--- | :--- |
| **`/services`** | `campaignPortrait` | • Hero CTA: `Browse the service menu ↓` (`#service-menu`)<br>• `ServiceExplorerClient.tsx`: **8 filter buttons** (`All`, `Haircuts`, `Styling`, `Colour`, `Texture`, `Treatments`, `Bridal`) with live item counts (`06`, `02`, etc.) and `aria-pressed`<br>• Live `.service-menu-status` bar with `Show all services` reset button when filtered<br>• Service cards with `Enquire about <service> →` (`/contact`) |
| **`/gallery`** | `/media/gallery/editorial-cut-process.webp` | • `GalleryExplorerClient.tsx`: Category filter tabs + responsive masonry/grid cards<br>• Interactive **Lightbox modal** with keyboard (`Escape`, `ArrowLeft`, `ArrowRight`), focus management, close button, and touch swipe |
| **`/artists`** | `/media/hero/hero-inset-hair-texture.webp` | • 3 discipline cards (`precision-cut-detail.webp`, `dimensional-colour-curls.webp`, `bridal-updo-detail.webp`) labeled `"Profile in progress"`<br>• Each card has `Discuss your look` (WhatsApp) / `Contact the salon` (`/contact`) |
| **`/experience`** | `/media/campaign/studio-interior-concept.jpg` | • 3 ritual cards (`Arrival`, `The studio`, `The finish`)<br>• Studio concept editorial block with `/media/services/consultation-colour-swatches.webp`<br>• Seawoods address + `Get Directions` + `Contact` link |
| **`/about`** | `/media/hero/hero-stylist-detail.webp` | • 2 philosophy cards (`Our philosophy`, `Our promise`)<br>• Studio concept editorial block with `/media/campaign/studio-interior-concept.jpg`<br>• Seawoods address + `Get Directions` |
| **`/journal`** | `/media/gallery/colour-process-reference.webp` | • Featured article card + secondary article grid linking to `/journal/[slug]` (`Read preview →`), each with reading time and draft preview badge |
| **`/journal/[slug]`** | Article artwork | • Full editorial preview body, reading time, and related stories links |
| **`/contact`** | `studio.detail` | • Confirmed Seawoods address, `Search this address in Google Maps`, WhatsApp enquiry panel (`InquiryComposer.tsx` with service topic selector & pre-filled message preview), and honest `"not published"` states for unconfirmed phone/email/hours |
| **`/privacy`** | `studio.detail` | • 3 privacy summary cards explaining zero website-side storage and device-side WhatsApp messaging |

---

## 6. Key Files Map (For Quick Reference)

- **Pages & Styles:** `src/app/page.tsx`, `src/app/[slug]/page.tsx`, `src/app/journal/[slug]/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`
- **Layout & Chrome:** `src/components/SiteChrome.tsx`, `src/components/SiteLayoutContent.tsx`, `src/components/InnerHero.tsx`, `src/components/MobileInquiryBar.tsx`
- **3D & Motion:** `src/components/VelvetMotionProvider.tsx`, `src/components/HeroStrands.tsx`, `src/components/HeroStrandsCanvas.tsx`, `src/components/HeroScene.tsx`, `src/components/SalonHeroScene.tsx`, `src/components/CraftSectionMotion.tsx`, `src/components/ServiceGridMotion.tsx`, `src/components/StudioImageReveal.tsx`, `src/components/VisitFaqPanel.tsx`, `src/components/FinalParticles.tsx`, `src/components/FinalParticlesCanvas.tsx`
- **Interactive Explorers & Enquiry:** `src/components/ServiceExplorerClient.tsx`, `src/components/GalleryExplorerClient.tsx`, `src/components/WhatsAppInquiry.tsx`, `src/components/InquiryComposer.tsx`
- **Content & Config:** `src/config/content.ts`, `src/config/media.ts`, `src/config/business.ts`, `src/config/seo.ts`, `src/lib/whatsapp.ts`
