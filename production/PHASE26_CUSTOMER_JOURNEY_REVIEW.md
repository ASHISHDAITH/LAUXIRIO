# Phase 26 — Customer journey review (26E)

A visitor-centric review of the delivered journey: can someone who lands on the
site understand what Velvet Salon and Spa offers, where it is, how it differs,
and reach WhatsApp without hunting?

## 1. Journey stages

1. **Arrival.** The hero states the name and character of the salon and leads
   with a primary "Enquire on WhatsApp" action. The message is prefilled and the
   copy makes clear the visitor reviews and sends it.
2. **Understanding the offer.** The intro and the services band explain the
   discipline; `/services` expands each service from Supabase (or the verified
   local fallback) with a contextual enquiry path per service.
3. **Seeing the work.** The lookbook band and `/gallery` present the original
   artwork; `/artists` is honest that profiles are in progress rather than
   inventing staff.
4. **Trust without fabrication.** No rating, review, price, hour, offer or
   scarcity claim is asserted. Where facts are unconfirmed the site says so and
   points to WhatsApp.
5. **Reaching the business.** WhatsApp is reachable from the header, the hero,
   the dark enquiry band, service/gallery/artist cards, `/experience`, `/contact`,
   the footer, and (on mobile) a sticky bar — never more than a screen away.
6. **Converting.** `/contact` carries a primary CTA, an `InquiryComposer` that
   composes a service-aware message, and a visit block.

## 2. Friction removed

- **Booking friction gone.** No calendar, slot, account or payment step blocks
  the visitor; `/booking` permanently redirects to `/contact`, so old links
  still land somewhere useful.
- **A missing exit fixed.** `/experience` had no enquiry path before Phase 26;
  it now has the same primary CTA as `/contact` plus a route back to services.
- **No dead controls.** Compact nav/mobile placements hide themselves when no
  number is configured; larger placements show an honest note instead of a
  broken link.
- **Simple navigation.** Six top-level links (About, Services, Lookbook, Artists,
  Studio, Journal) plus the enquiry action; a skip link precedes them.

## 3. Mobile first action

The sticky mobile inquiry bar keeps the primary action in reach on small screens
and renders nothing when unconfigured, so it never becomes a dead tap target.
The header carries the desktop equivalent.

## 4. Honesty checks

- The site does not claim a message was sent automatically.
- Illustrative artwork is labelled as illustrative, not as real salon/team
  photography.
- "Profiles in progress", "publication date pending" and "hours not supplied"
  are stated plainly.
- No deceptive scarcity, fake promotion, fake review or invented claim appears.

## 5. Remaining journey blockers (owner-side, not code)

- No verified WhatsApp number → the CTA shows the honest unconfigured state.
- No verified contact details (phone/email/hours) → those facts stay unpublished
  rather than guessed.
- No verified interior/team photography → illustrative artwork is disclosed as
  such, and `/experience` names the asset gap instead of faking it.

## 6. Verdict

The journey is coherent, honest and low-friction, and it always has a WhatsApp
exit. The single thing standing between a visitor and a sent enquiry is the
owner-supplied verified number.
