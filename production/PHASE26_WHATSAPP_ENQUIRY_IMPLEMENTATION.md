# Phase 26 — WhatsApp enquiry experience (26D)

WhatsApp click-to-chat is the site's single customer conversion channel. This
report records how it is implemented and what Phase 26 changed.

## 1. Link format and helper

`src/lib/whatsapp.ts` produces the official link
`https://wa.me/<digits>?text=<url-encoded-message>`:

- `normalizeWhatsAppNumber(input)` strips every non-digit, removes leading
  `00`, rejects values shorter than 8 or longer than 15 digits, and rejects a
  leading `0`. So `+91 98765 43210`, `0091-98765-43210` and `(91) 98765 43210`
  all reduce to the digits-only international form `wa.me` requires; a bad value
  returns `null`.
- `isValidWhatsAppNumber` wraps the same rule.
- `buildWhatsAppLink(number, message?)` returns `null` for an invalid/missing
  number (so no dummy destination is ever emitted), and appends
  `?text=` + `encodeURIComponent(message)` when a message is supplied.

The number is **never invented or guessed**; it comes from verified config
(preferred: public `site_settings.whatsapp_number`; fallback: server-only
`WHATSAPP_NUMBER`).

## 2. Typed prefilled messages

```ts
export const whatsappMessages = {
  home:    "Hello, I would like to enquire about your salon services.",
  service: (name) => `Hello, I would like to know more about ${name}.`,
  lookbook:"Hello, I would like to discuss a look I have in mind.",
  studio:  "Hello, I would like to ask about visiting the studio.",
  contact: "Hello, I would like to contact the studio.",
};
```

`buildInquiryMessage(serviceName?, note?)` composes the composer's message. All
messages are short, contain no personal data and no tracking identifiers.

## 3. The action component

`src/components/WhatsAppInquiry.tsx` (client) renders one action with variants
`button | text | nav | mobile`:

- `target="_blank"` + `rel="noopener noreferrer"` (safe external link).
- Accessible label: `"<label> — about <context>. Opens WhatsApp in a new tab."`
  when a context is given (e.g. a service name), otherwise
  `"<label> — opens WhatsApp in a new tab."`.
- An inline WhatsApp glyph (`aria-hidden`, `focusable="false"`).
- **Honest unconfigured state:** when `buildWhatsAppLink` returns `null` it
  renders `role="note"` text "WhatsApp enquiries are not configured yet…" — or,
  with `hideWhenUnconfigured`, nothing at all (used by the compact nav/mobile
  placements so no dead control is shown).
- It never claims a message was sent automatically; the copy states WhatsApp will
  open with the enquiry ready to review and send.

## 4. CTA placement

| Placement | Where | Variant |
|---|---|---|
| Header nav | `SiteChrome.tsx` (desktop) | `nav` |
| Mobile menu | `SiteChrome.tsx` | `nav` |
| Homepage hero | `page.tsx` | `button` |
| Dark enquiry band | `page.tsx` (`#enquire`) | `button` |
| Service cards / detail | `InteractiveSections.tsx` | varies |
| Lookbook / artists | `[slug]/page.tsx` | `text` |
| `/experience` studio | `[slug]/page.tsx` | **added Phase 26** · `button` |
| `/contact` | `[slug]/page.tsx` | `button` + `InquiryComposer` |
| Footer | `SiteChrome.tsx` | `text` |
| Mobile sticky bar | `MobileInquiryBar.tsx` | `mobile` |

Actions are contextual, not a wall of identical buttons: labels read "Enquire on
WhatsApp", "Discuss your look", "Contact the studio", etc., each with a
prefilled message matched to the page/service.

## 5. Phase 26 change

- Added the WhatsApp enquiry action to `/experience` (see
  `PHASE26_COMPONENT_AND_LAYOUT_IMPLEMENTATION.md` §3), so the studio page has
  the same conversion path as every other public page.
- Renamed the last booking-era classes `nav-book`/`mobile-nav-book` to
  `nav-inquiry`/`mobile-inquiry`; behaviour unchanged (the element already
  rendered a `variant="nav"` WhatsApp action).

## 6. Retired booking interactions (confirmed absent)

No calendar, slot picker, account, checkout, payment, CRM, automated WhatsApp
Business API, webhook, SMS or email automation exists. `/booking`
`permanentRedirect`s to `/contact`. The API-contract check confirms
`/api/appointments` and `/api/admin/appointments` both return 404.

## 7. Status

**WhatsApp number: OWNER REQUIRED.** With no verified number configured, every
CTA renders the honest unconfigured state (or is hidden for compact placements);
no fallback or invented number is used. `/api/health` reports
`whatsapp=unconfigured`. Recorded as an owner blocker.
