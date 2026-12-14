# Phase 26 — Component & layout implementation (26B/26D)

This report lists exactly what Phase 26 changed in code, with the reason. The
scope was deliberately narrow: close real defects, retire the last booking-era
naming, and give `/experience` the enquiry action every other public page
already had. No new architecture, no content invented.

## 1. `src/components/SiteChrome.tsx` — retire booking-era class names

The header's desktop enquiry link and the mobile-menu enquiry link still used
`nav-book` / `mobile-nav-book`, left over from the retired booking platform even
though both now render a WhatsApp action.

| Before | After |
|---|---|
| `className="mobile-nav-book"` (mobile menu link) | `className="mobile-nav-inquiry"` |
| `className="nav-book"` (desktop header link) | `className="nav-inquiry"` |

No visual or behavioural change was intended: the element already rendered
`WhatsAppInquiry variant="nav"`. Only the class name changed, to stop the active
markup describing a product that no longer exists.

## 2. `src/app/globals.css` — matching selector renames

Five rules referenced the old names; each was renamed so styling is unchanged:

- `.nav-links .mobile-nav-book { display: none; }` → `.nav-links .mobile-nav-inquiry { display: none; }`
- `.nav-book { … }` → `.nav-inquiry { … }`
- `.nav-book:hover { … }` → `.nav-inquiry:hover { … }`
- `.nav-wrap.scrolled .nav-book { … }` → `.nav-wrap.scrolled .nav-inquiry { … }`
- inside `@media (max-width: 980px)`: `.nav-links .mobile-nav-book { … }` → `.nav-links .mobile-nav-inquiry { … }` and `.nav-book { display: none; }` → `.nav-inquiry { display: none; }`

## 3. `src/app/[slug]/page.tsx` — enquiry action on `/experience`

The studio page (`/experience`) was the only content page with no way to reach
the salon. Phase 26 added an enquiry block immediately before the location
block, mirroring `/contact`:

```tsx
{slug === "experience" && (
  <div className="contact-actions">
    <WhatsAppInquiry
      className="primary-button"
      variant="button"
      label="Enquire on WhatsApp"
      context="the studio experience"
      message={whatsappMessages.studio}
    />
    <Link className="text-link dark-link" href="/services">Review the service menu <ArrowRight size={14} /></Link>
  </div>
)}
```

The message uses `whatsappMessages.studio` ("Hello, I would like to ask about
visiting the studio."), so the prefilled text is contextual and honest. The
accessible label becomes "Enquire on WhatsApp — about the studio experience."
via `WhatsAppInquiry`.

## 4. Journey coverage after Phase 26

| Page | WhatsApp action |
|---|---|
| `/` | hero + dark enquiry band + nav + footer + sticky mobile bar |
| `/about` | nav + footer |
| `/services` | per-service card + page + nav + footer |
| `/gallery` | nav + footer |
| `/artists` | per-artist "Discuss your look" + nav + footer |
| `/experience` | **added in Phase 26** + nav + footer |
| `/journal` | nav + footer |
| `/journal/[slug]` | nav + footer |
| `/contact` | primary CTA + composer + visit block + nav + footer |
| `/privacy` | nav + footer |

## 5. Not changed (and why)

- **Dormant `.testimonial*` CSS** (globals.css 778–797, 1343–1344, 1394–1397):
  retained so a future, permission-cleared testimonial can be styled. Nothing
  renders it and no testimonial is claimed to exist.
- **Unused `src/components/BeautyScene.tsx`** and its `.scene-fallback` rule:
  unreferenced legacy; left in place (deleting it is out of scope and carries no
  benefit to the visitor).
- **No new components or tokens**: the existing component vocabulary already
  covers the journey; adding abstractions would be churn.

## 6. Verification of these changes

- `npm run lint` → exit 0 · `npm run typecheck` → exit 0 (clean).
- `npm run quality` → 14/14 PASS, gate exit 0 (see
  `PHASE26_TEST_MANIFEST.json`).
- No class name `nav-book` / `mobile-nav-book` remains in `src/`.
