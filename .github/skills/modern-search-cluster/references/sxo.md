# SXO: Search Experience Optimization

SXO connects the search promise to the real experience after a visitor lands.

## Intent match
- Match each target query to the page that actually answers it.
- Service-intent searches should reach verified service information.
- Location-intent searches should expose the confirmed address and directions link.
- Appointment-intent searches should reach the existing booking request path.
- Do not send every intent to the homepage or create duplicate thin pages.

## Mobile speed and stability
- Test representative mobile viewports and interactions.
- Record lab measurements separately from field Core Web Vitals.
- Aim for Google's published good thresholds: LCP <= 2.5s, INP <= 200ms, CLS <= 0.1.
- Do not claim field metrics without CrUX/Search Console or real-user data.
- Keep the local 3D model progressive, retain poster fallback, reduced-motion support and responsive DPR.

## Conversion
- Verify CTA targets, visible booking entry, validation, error states and confirmation language.
- A submitted request is not a confirmed appointment.
- Preserve booking API and database logic unless separately requested.
- Report database-dependent behavior separately when configuration is absent.

## Scannability and proof
- Prefer descriptive headings, short sections, useful lists and natural copy.
- Place only verified facts near booking CTAs.
- Never present stock imagery as client work or staff identity.
- Reviews, credentials, prices and service outcomes must be real and documented.

## Return visits
- Suggest useful aftercare/maintenance resources and published editorial content.
- Draft journal entries remain noindex until owner approval.
- Do not add email/SMS marketing, loyalty tracking, cookies or profiling without a genuine business requirement and privacy review.

## Human and agent accessibility
- Use semantic HTML, meaningful link text, labels, keyboard support and visible focus.
- Keep essential business facts outside canvas/WebGL/image-only content.
- Do not expose private APIs or database details for AI-agent convenience.
