# Phase 26 — Current-state audit (26A)

Velvet Salon and Spa · Phase 26 · audit performed against the real source
(tree, routes, components, styles, config and scripts), not against
documentation. This report records what exists, what is strong, what is weak,
and the concise implementation plan that was then executed.

Branch at audit time: `main` · HEAD `763b6de` · `main...origin/main [behind 12]`
with a large **uncommitted Phase 25 working tree** that was preserved untouched
(no stage/commit/push/merge/rebase/reset/clean/stash, no deploy).

## 1. Public routes

| Route | Source | Notes |
|---|---|---|
| `/` | `src/app/page.tsx` | Homepage: hero, intro, services, lookbook, experience, journal, enquire band. |
| `/about` | `src/app/[slug]/page.tsx` | Editorial copy + studio block + location block. |
| `/services` | `src/app/[slug]/page.tsx` | `ServiceExplorer` (Supabase-aware). |
| `/gallery` | `src/app/[slug]/page.tsx` | `GalleryExplorer` (Supabase-aware). |
| `/artists` | `src/app/[slug]/page.tsx` | Honest "profiles in progress" directory; illustrative-artwork disclosure. |
| `/experience` | `src/app/[slug]/page.tsx` | Studio page. **Had no enquiry action** before Phase 26 (fixed). |
| `/journal` | `src/app/[slug]/page.tsx` | Draft editorial previews. |
| `/journal/[slug]` | `src/app/journal/[slug]/page.tsx` | Article page, `instant = false`. |
| `/contact` | `src/app/[slug]/page.tsx` | WhatsApp CTA + `InquiryComposer` + visit info. |
| `/privacy` | `src/app/[slug]/page.tsx` | Honest privacy copy (no booking/accounts). |
| `/booking` | `src/app/[slug]/page.tsx` | `permanentRedirect("/contact")` — kept for link continuity. |

`src/config/seo-routes.json` lists 9 indexable routes; `/booking` is excluded.
`robots.ts` allows `/` and disallows `/api/`; `sitemap.ts` emits indexable routes
+ linked journal articles.

## 2. Header / footer / navigation

`src/components/SiteChrome.tsx` renders the skip link, header (About, Services,
Lookbook, Artists, Studio, Journal), a WhatsApp action, the mobile menu, and the
footer (`id="contact"`) with address, enquiry actions, hours fallback and the
bottom bar. The sticky mobile inquiry bar is `MobileInquiryBar.tsx`.

**Defect found:** the last booking-era class names survived here — `nav-book`
and `mobile-nav-book` — even though the button is now a WhatsApp enquiry action.
Generic naming left over from the retired booking platform.

## 3. Homepage journey

Hero (`HeroScene` → `SalonHeroScene`, with `HeroCampaignMedia` poster) →
primary WhatsApp action → intro → services → lookbook → experience/journal →
dark enquiry band → footer. Ordering matches the brief's target journey.

## 4. Media / artwork

All 22 public media placements are **original, project-owned SVG artwork** under
`public/media/original/`; there is no third-party rights holder. `npm run
audit:media` reports **READY** (22 inspected, 22 approved-owned, 0 placeholders,
0 broken/empty files, 0 structural errors). The uploaded jewellery reference
belongs to another project and was **not** imported.

## 5. WhatsApp integration

`src/lib/whatsapp.ts` provides `normalizeWhatsAppNumber` (digits-only, 8–15,
no leading zero), `isValidWhatsAppNumber`, `buildWhatsAppLink`
(`https://wa.me/<digits>?text=<encoded>`), typed `whatsappMessages`
(`home`, `service(name)`, `lookbook`, `studio`, `contact`) and
`buildInquiryMessage`. `src/components/WhatsAppInquiry.tsx` renders the action
for variants `button | text | nav | mobile`, opens in a new tab with
`rel="noopener noreferrer"`, carries an accessible label, and shows an honest
unconfigured state (no fallback number) via `hideWhenUnconfigured`.

**Gap found:** `/experience` carried no enquiry action.

## 6. Supabase client + data access

`src/lib/supabase/server.ts` reads only `NEXT_PUBLIC_SUPABASE_URL` +
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `..._ANON_KEY`), returns `null` when
unconfigured, and creates a cached client with `persistSession: false`. No
`@supabase/ssr`, no service-role key. `src/lib/site-content.ts` reads
`services` / `gallery_items` / `team_members` filtered to `published = true`
ordered by `sort_order`, and falls back per section to `src/config/content.ts`.
`src/lib/site-settings.ts` resolves settings with precedence Supabase →
server-only env → premises.

## 7. Migrations / RLS

`supabase/migrations/0001_site_content.sql` defines `site_settings`, `services`,
`gallery_items`, `team_members`, `testimonials`, `editorial_content`; enables
RLS on every table; creates **SELECT-only** policies `to anon, authenticated`
`using (published = true)` (testimonials additionally require
`publication_permission <> 'pending'`); grants `select` explicitly; and issues
**no** insert/update/delete grant to `anon`/`authenticated`. Not applied to any
production project from this repository.

## 8. SEO / structured data

`src/lib/seo.ts` builds page metadata, `BeautySalon` + `WebSite` JSON-LD from
verified facts, and validates `NEXT_PUBLIC_SITE_URL`. Strict SEO audit: 0 errors,
0 warnings, 1 configuration notice (`NEXT_PUBLIC_SITE_URL` unset).

## 9. Accessibility / responsive / performance

Semantic landmarks, skip link, visible focus, reduced-motion handling, WebGL
fallback and status publication, Next image optimisation. 9-viewport responsive
suite and axe WCAG 2.2 AA suite both pass.

## 10. Tests / quality gate

`npm run quality` runs 14 categories and writes `MASTER_TEST_MANIFEST.json`.
Baseline before any Phase 26 edit: **14/14 PASS, exit 0**. Auxiliary:
`search:cluster:strict` (31/31, FAIL 0) and `audit:media` (READY).

## 11. Weak / generic / inconsistent findings

1. **Booking-era class names** `nav-book` / `mobile-nav-book` still in
   `SiteChrome.tsx` + `globals.css` (the only remaining booking-era naming in
   active markup).
2. **Stale documentation**: `brain.md` and `.github/copilot-instructions.md`
   described the dark/inversion layer with the word "booking" long after the
   booking UI was retired.
3. **Missing enquiry action** on `/experience`.
4. **Dormant CSS**: `.testimonial*` rules exist (globals.css 778–797, 1343–1344,
   1394–1397) but no testimonial component renders — retained deliberately so a
   future, permission-cleared testimonial can be styled; not rendered and not
   claimed as present.
5. **Unused legacy component**: `BeautyScene.tsx` (+ its `.scene-fallback` rule)
   is unreferenced. Left in place (no delete instruction; removing it is out of
   scope and risks nothing).
6. **Hardcoded content that is Supabase-migratable**: services, gallery and
   artists already resolve through Supabase when configured; `pageContent` copy
   and journal previews remain local by design (no table for them yet).

## 12. Implementation plan (executed)

Scope was kept to real defects — no architecture churn, no fabrications:

- Rename the last booking-era classes `nav-book` → `nav-inquiry` and
  `mobile-nav-book` → `mobile-nav-inquiry` in `SiteChrome.tsx` and every
  `globals.css` rule that referenced them (5 rules).
- Add a WhatsApp enquiry action to `/experience`.
- Correct the stale "booking" wording in `brain.md` and
  `.github/copilot-instructions.md`; add the Phase 26 record + report index.
- Re-run the full gate and the strict audits; capture exact results.
- Write the 11 Phase 26 reports; leave the working tree unstaged.

## 13. Deliberately not changed

- No new Supabase project, no migration applied to production, no new tables.
- No number, price, hour, staff identity, review or offer invented.
- No test weakened; no historical report deleted.
- Dormant `.testimonial*` CSS and unused `BeautyScene.tsx` left as-is.
