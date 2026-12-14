# Phase 25 — WhatsApp inquiry implementation

## 1. Approach

The primary conversion path is a **customer-initiated WhatsApp click-to-chat
link**: `https://wa.me/<international-number>?text=<url-encoded-message>`. The
customer reviews a short prefilled message and sends it from their **own**
WhatsApp. There is deliberately **no** WhatsApp Business Cloud API, no webhook,
no Twilio/messaging provider, and no server-side message storage.

## 2. Core helpers — `src/lib/whatsapp.ts`

- `normalizeWhatsAppNumber(input)` — strips every non-digit and a leading `00…`,
  then accepts only **8–15 digits** that do **not** start with `0`. Returns `null`
  when the value cannot be a valid international number. This is the single guard
  against inventing or guessing a number.
- `buildWhatsAppLink(number, message?)` — returns the `wa.me` URL, with
  `encodeURIComponent` applied to the message; returns `null` for an invalid
  number so **no dummy destination is ever emitted**.
- `whatsappMessages` — short, natural, PII-free templates for `home`, `service`,
  `lookbook`, `studio`, `contact`.
- `buildInquiryMessage(serviceName?, note?)` — composes the composer's message
  from an optional verified service name and an optional customer note.
- `WHATSAPP_READY_NOTE` — the customer-facing wording shown next to inquiry
  actions ("WhatsApp will open with your enquiry ready to send…").

## 3. Number resolution and precedence

`src/lib/site-settings.ts` resolves the number server-side with this precedence:

1. the client-owned Supabase **`site_settings.whatsapp_number`** (published row), then
2. the server-only **`WHATSAPP_NUMBER`** environment variable, then
3. no number → `whatsappNumber: null`.

The number is **never** read from a `NEXT_PUBLIC_*` variable. It is resolved on
the server and handed to the client through `InquiryProvider`
(`src/components/InquiryProvider.tsx`) as a plain prop, so nothing secret is baked
into the browser bundle. The Supabase read is defensive: an outage falls back to
the verified local configuration and never takes the site down.

## 4. The action component — `src/components/WhatsAppInquiry.tsx`

`<a href={wa.me/…} target="_blank" rel="noopener noreferrer" aria-label={…}>`

- Variants: `button`, `text`, `nav`, `mobile`.
- Accessible label is explicit (e.g. *"Ask about this service — about Signature
  Cut. Opens WhatsApp in a new tab."*), so screen-reader users know it leaves the
  site.
- **Honest unconfigured state:** when `buildWhatsAppLink` returns `null` the
  component renders a `role="note"` message — *"WhatsApp enquiries are not
  configured yet. Please check back shortly."* — or nothing at all when
  `hideWhenUnconfigured` is set (used for compact placements that must not show a
  dead control). It never renders a broken or guessed link.

## 5. The enquiry composer — `src/components/InquiryComposer.tsx`

A small client component that lets the visitor pick an optional service and add a
short note, then builds the prefilled message. On submit it calls
`window.open(href, "_blank", "noopener,noreferrer")` — **no data is sent to any
server**. In the unconfigured state it renders an honest explanation instead of a
form.

## 6. CTA placements (brief checklist → implementation)

| Required placement | Where it lives |
|---|---|
| Navigation | `src/components/SiteChrome.tsx` — desktop header (`variant="nav"`) and mobile menu (`variant="nav"`) |
| Hero | `src/app/page.tsx` — primary hero button (*Enquire on WhatsApp*) |
| Service sections | `src/components/InteractiveSections.tsx` — per-service *"Ask about this service"* (service name passed as `context`) |
| Lookbook | `src/components/InteractiveSections.tsx` — gallery *"Discuss your look"* |
| Artist profiles | `src/app/page.tsx` (homepage experts) and `src/app/[slug]/page.tsx` (`/artists`) — *"Discuss your look"* |
| Contact | `src/app/[slug]/page.tsx` (`/contact`) — primary button, the visit panel link, and the composer |
| Final homepage CTA | `src/app/page.tsx` — the `#enquire` band: intro text link + composer |
| Mobile sticky | `src/components/MobileInquiryBar.tsx` — fixed bar on small screens (renders nothing when unconfigured) |
| Other surfaced CTAs | Craft section text link, pricing *"Start an enquiry"*, footer text link |

## 7. Honesty guarantees

- The UI never claims an enquiry was delivered before the customer sends it. The
  copy says the message *opens in WhatsApp, ready to review and send*.
- No number is invented, guessed or defaulted. With no verified number the site
  shows the honest unconfigured state everywhere.
- No PII, cookies or tracking identifiers are placed in a prefilled message.

## 8. Verification

- `tests/unit/whatsapp.test.ts` covers normalisation boundaries (length, leading
  zero, non-digit stripping) and link/message building.
- The quality gate's live API check reports `whatsapp=unconfigured`, confirming
  the honest state is what the running site serves while the owner has not yet
  supplied a number (see `production/MASTER_TEST_MANIFEST.json`, `ownerBlocked`:
  `whatsapp-number` = OWNER REQUIRED).
