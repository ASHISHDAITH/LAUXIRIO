# Phase 25 — Layout and content completion

## 1. Principle

Every page must be **complete and honest**: no blank headings, no missing image
sources, no fabricated reviews/awards/prices/hours, and an explicit "not yet
published" state wherever a fact is unknown. Where the scope change removed a
feature (booking), the affected copy was rewritten around the WhatsApp enquiry
path rather than left trailing a dead end.

## 2. Route-by-route content state

| Route | Content | Honesty state |
|---|---|---|
| `/` | Hero → philosophy → service menu → craft → lookbook → artists → the standard band → "a clear path to your visit" (Discover / Ask / Continue) → enquiry band + composer | Disclosures on every image and the 3D scene; no invented facts |
| `/about` | "Beauty, without excess." + Philosophy / Promise + a studio-concept editorial and the location block | Studio imagery flagged as visual reference only |
| `/services` | Inner hero + the shared `ServiceExplorer` on the site's service data | "By consultation · timing and price confirmed with the salon" |
| `/gallery` | Inner hero + the `GalleryExplorer` (filters + lightbox) | "Original studio artwork … not verified client results" |
| `/artists` | Artist directory | "Profile in progress", "Profile details are pending confirmation", "Illustrative artwork" |
| `/experience` | "A space for considered ritual." + Arrival / The studio / The finish | "Facilities and accessibility information will be added after they are confirmed" |
| `/journal` | Inner hero + featured + grid of draft previews | "Draft previews … awaiting owner review. No publication dates … supplied." |
| `/journal/[slug]` | Article preview + related stories | Publication date pending; reading time shown |
| `/contact` | "Start a conversation." + Enquiries + WhatsApp primary action + composer + Before-your-visit panel + location block | "telephone, email and opening details have not been provided"; "Confirmed public opening hours have not been supplied" |
| `/privacy` | Enquiries / Website data / Third parties | States plainly the site runs "no booking form, account system, checkout or payment step" |

## 3. Layout defects found and fixed

### 3.1 Enquiry-band overflow on narrow phones (fixed)

- **Symptom:** `tests/e2e/smoke.spec.ts` "Responsive layout integrity" reported
  horizontal overflow of **3px at 360px** and **43px at 320px** (fail: must be
  ≤ 1px).
- **Diagnosis:** an element-by-element measurement (a temporary Playwright probe)
  showed the offender was the two-column `.inquiry` grid (`grid-template-columns:
  .8fr 1.2fr`, `gap: clamp(40px, 6vw, 90px)`), whose **343px min-content** could
  not shrink below the 320/360px viewport; the unconfigured composer's right edge
  was pinned at x=363.
- **Fix:** inside the existing `@media (max-width: 700px)` block,
  `.inquiry { grid-template-columns: 1fr; gap: 40px; }` — the intro stacks above
  the composer.
- **Verified:** overflow is **0** at 320/360/390/430px; the responsive suite passes
  at all nine widths.

### 3.2 Enquiry-band contrast on the dark ground (fixed)

The unconfigured composer's eyebrow failed axe `color-contrast` (2.32:1) because
the composer did not re-declare `--surface-raised` inside the dark band. Fixed by
re-declaring it (see `PHASE25_PREMIUM_DESIGN_AUDIT.md` §4.1 and
`PHASE25_COLOR_AND_TYPOGRAPHY.md` §4).

## 4. Booking-copy rewrite

Every route that previously pointed at booking now points at WhatsApp or the
contact page:

- Homepage path cards: **Discover** (→ `/services`), **Ask** (→ WhatsApp),
  **Continue** (→ `/contact`).
- The final enquiry band copy: *"Compose a short enquiry and continue the
  conversation directly on WhatsApp. The studio replies from its own WhatsApp;
  nothing is stored on this website."*
- `/privacy`: rewritten to describe the WhatsApp enquiry model and the absence of
  any website-side storage.
- `/contact`: replaced booking with the WhatsApp primary action, the composer and
  a "Before your visit" panel (WhatsApp enquiries / services & pricing / opening
  hours / studio address).
- `/booking`: served as a **permanent redirect to `/contact`** so old links work.

## 5. Navigation and chrome

The desktop header, mobile menu and footer carry WhatsApp actions, and a sticky
**mobile inquiry bar** is always reachable on small screens. All inquiry
placements render the honest unconfigured state (or nothing) when no verified
number exists, so there is never a dead control.

## 6. Verification

- `npm run seo:check` (strict) — no technical errors across the 12 checked routes.
- axe WCAG 2.2 AA — passes on all public routes.
- Responsive suite — nine widths 320→1920, no overflow, no broken images.
- Content review — no blank headings, no missing image sources, no fabricated
  facts (route-by-route, above).
