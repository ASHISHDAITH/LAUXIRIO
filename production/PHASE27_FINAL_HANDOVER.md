# Phase 27 — Final handover

Velvet Salon and Spa · Monday delivery sprint · Prepared 13 December 2026.

This document is the client handover for the finished website. It records what
was verified, what is configured, what is **honestly withheld pending owner
input**, and what remains before the site can be called *production-ready*.

---

## Status at a glance

| Question | Answer |
|---|---|
| Is the website finished and reviewable? | **Yes — client-review-ready.** Every public page is complete, polished and functional in a local / authorized preview. |
| Is it production-ready? | **Not yet.** Owner-supplied credentials, content and authorization are still outstanding (see §6). |
| Engineering quality gate | **14/14 PASS, exit 0** (`npm run quality`). |
| Full Playwright suite | **127/127 passed.** |
| Anything fabricated? | **No.** No invented number, price, hours, staff, review or photograph. |
| Was anything deployed or committed? | **No.** Working tree preserved; nothing staged, committed, pushed or deployed. |

**Delivery classification (per brief §11):** the website is **A — client-review-ready**.
It is **not** **B — production-ready** while the owner inputs in §6 are missing.

---

## 1. What has been completed

- **A complete, premium, customer-facing marketing website** — homepage plus nine
  public content routes, all sharing one dark-editorial-luxury design system,
  responsive from 320px to 1920px.
- **One consistent conversion path everywhere:** a customer-initiated WhatsApp
  click-to-chat enquiry. Every enquiry surface is wired through the same reusable
  system and degrades to an honest "not configured" note when no number exists.
- **A client-owned, public-read-only Supabase content model** with a versioned,
  review-ready migration. Reads fall back per-section to verified local content,
  so no page can render empty because of a backend problem.
- **No fake content anywhere** — every unverified fact (hours, phone, prices,
  staff, reviews, photography) is either withheld or explicitly labelled.
- **Verified quality:** the full gate and the full browser suite both pass, with
  accessibility (WCAG 2.2 AA) and responsive integrity green across nine widths.

No new architecture, dependency, route, database table or visual redesign was
introduced in this phase; the work was finish, verify and document.

---

## 2. Pages and functionality verified

All public routes return **200** and were checked for broken links, missing
images, empty sections, placeholder copy and horizontal overflow (automatically
and by reading the source).

| Route | What it is | Enquiry path |
|---|---|---|
| `/` | Homepage — hero, philosophy, service explorer, craft, lookbook, artists, standard, packages, dark enquiry band with composer | Hero button, packages button, composer |
| `/about` | The studio — philosophy & promise, studio concept, address block | via footer / nav |
| `/services` | Service menu — filterable service explorer (6 services) | per-service "Ask about this service" |
| `/gallery` | Lookbook — filterable, lightbox with keyboard/touch support | via nav / mobile bar |
| `/artists` | The collective — three role profiles, clearly marked "in progress / illustrative" | "Discuss your look" per profile |
| `/experience` | Inside the studio — arrival, studio, finish + address block | primary "Enquire on WhatsApp" |
| `/journal` | Editorial index — featured + grid (3 **draft** previews) | via nav / mobile bar |
| `/journal/[slug]` | 3 draft article previews (`noindex`) | via nav / mobile bar |
| `/contact` | Contact — enquiry button, composer, visit-information grid, address block | primary button, composer, text link |
| `/privacy` | Privacy — explains the WhatsApp-only, no-storage model | — |
| `/booking` | Retired; permanent-redirects to `/contact` (verified 200) | — |
| `/api/health` | Coarse health probe (no connection details leaked) | — |
| `/sitemap.xml`, `/robots.txt`, `/og-image.png` | SEO / social endpoints (verified 200) | — |

**Navigation:** desktop header nav, mobile hamburger menu (with `aria-expanded` /
`aria-controls`), footer nav, and a sticky mobile enquiry bar. All internal links
(`href="/..."`) resolve to valid routes. No horizontal overflow at any of the
nine tested widths (320 · 360 · 390 · 430 · 768 · 1024 · 1280 · 1440 · 1920).

**Retired booking interactions:** there is no booking form, booking API or admin
console. `/booking` redirects to `/contact`; the former booking API routes return
**404** (verified live). The only route handler is `GET /api/health`.

---

## 3. Supabase configuration and migration status

- **Model:** the client's **existing** project, using only the browser-safe
  **publishable / anon** key. No second project was created. No secret or
  service-role key is used anywhere in browser code (the client is built
  server-side with `persistSession: false`).
- **Migration:** [`supabase/migrations/0001_site_content.sql`](file:///c:/sallon/supabase/migrations/0001_site_content.sql)
  is authored, idempotent and review-ready. It defines six public tables
  (`site_settings`, `services`, `gallery_items`, `team_members`, `testimonials`,
  `editorial_content`) with **RLS enabled on every table**, **select-only**
  policies (`using (published = true)`; testimonials additionally require
  `publication_permission <> 'pending'`) and explicit `grant select` to
  `anon`/`authenticated`. **No write grant or policy exists for anonymous users.**
- **Migration status: NOT APPLIED from this repository.** No production database
  was modified. Applying it needs the owner's project credentials and explicit
  authorization (§6, D1–D4).
- **Current runtime state:** the Supabase URL/key are **not configured**, so
  [`src/lib/site-content.ts`](file:///c:/sallon/src/lib/site-content.ts) and
  [`src/lib/site-settings.ts`](file:///c:/sallon/src/lib/site-settings.ts) serve
  the verified **local fallback** content and the honest "WhatsApp unconfigured"
  state. `/api/health` reports `content=local`, `whatsapp=unconfigured`.
- **Resilience verified:** a missing, empty, unreachable or erroring Supabase
  project falls back per-section to local content and never breaks a page; no
  connection details are logged.
- **Anonymous safety:** with the migration applied, anonymous visitors can only
  `select` rows where `published = true`; they cannot insert, update, delete or
  upload. This is enforced by RLS + grants, verified by policy inspection.
- **No credential was printed, requested, logged or committed** — this document
  contains no key, token, URL fragment or secret of any kind.

---

## 4. WhatsApp configuration status

- **Implementation:** [`src/lib/whatsapp.ts`](file:///c:/sallon/src/lib/whatsapp.ts)
  normalises the number (digits only, 8–15 digits, no leading zero, strips a
  leading `00`) and builds `https://wa.me/<digits>?text=<url-encoded message>`.
  [`src/components/WhatsAppInquiry.tsx`](file:///c:/sallon/src/components/WhatsAppInquiry.tsx)
  renders it with `target="_blank"` and `rel="noopener noreferrer"` and a
  descriptive `aria-label`. The number is resolved **server-side**
  (Supabase `site_settings.whatsapp_number` → server-only `WHATSAPP_NUMBER` →
  none) and passed to the browser as a plain prop — never from a `NEXT_PUBLIC_*`
  variable.
- **Number status: NOT CONFIGURED.** No verified number has been supplied, so
  every enquiry action shows the honest state ("WhatsApp enquiries are not
  configured yet", or nothing for the compact nav placement). **No number was
  invented or guessed.**
- **URL generation verified live** (no message sent) with a *format sample* only:

  ```
  general  : https://wa.me/<digits>?text=Hello%2C%20I%20would%20like%20to%20enquire%20about%20your%20salon%20services.
  service  : https://wa.me/<digits>?text=Hello%2C%20I%20would%20like%20to%20know%20more%20about%20Signature%20cut.
  contact  : https://wa.me/<digits>?text=Hello%2C%20I%20would%20like%20to%20contact%20the%20studio.
  invalid "12345" -> null ; missing number -> null
  normalize("+91 98765 43210") -> 919876543210 ; normalize("0123456789") -> null
  ```

  Messages are context-specific: **general** (homepage), **per-service** (service
  cards), **contact**, and **studio** (experience). The composer builds a
  service + free-text message and shows a live preview.
- **What the customer sees:** WhatsApp opens a **prefilled message the customer
  reviews and sends manually** from their own WhatsApp. The site itself sends
  nothing, stores nothing and never claims the message was delivered — this is
  stated in the composer ("Nothing is sent to this website…") and on `/privacy`.
- **To activate:** supply the verified number (§6, A1).

---

## 5. Verified business content

Content that is **confirmed and safe to publish as-is**:

- **Salon name:** Velvet Salon and Spa ([`src/config/business.ts`](file:///c:/sallon/src/config/business.ts)).
- **Address:** Shop No. 4, Krishna Changa Naik Marg, Seawoods West, Sector 44A,
  Seawoods, Navi Mumbai, Maharashtra 400706, India. The directions link is a
  Google Maps **address search**, described as such ("Opens a Google Maps search
  for this address"), **not** a verified place pin.
- **Service categories / names** (descriptive, no prices): Signature cut,
  Dimensional colour, Hair & scalp ritual, Grooming ritual, Bridal & occasion
  beauty, Personal consultation.
- **Design & media:** all 22 public image placements are **original, project-owned
  studio artwork** under `public/media/original/` (generated in-repo by
  `scripts/generate-original-media.mjs`), each visibly disclosed as "Original
  studio artwork". Media audit: **READY** (22/22 approved-owned, 0 placeholders).

Content that is **honestly withheld / clearly labelled** (not fabricated):

- Opening hours, telephone, email, social links — **not shown** on the site.
- Prices and timings — **deliberately not displayed** ("Timing and price
  confirmed with the salon").
- Staff identities — role labels only, marked "Profile in progress" and
  "Illustrative, not representations of confirmed Velvet Salon and Spa staff".
- Testimonials / reviews — **none shown** anywhere.
- Journal articles — three **draft previews**, `noindex`, "Publication date
  pending"; no expert credentials claimed.
- Facilities / accessibility — "will be added after they are confirmed".

Full item-by-item list for the owner:
`production/PHASE27_OWNER_INPUT_CHECKLIST.md`.

---

## 6. Owner-provided information still needed

Summarised from the checklist; **none of it is invented or pre-filled**.

| Priority | Item | Blocks |
|---|---|---|
| **Critical** | Verified WhatsApp number (international, digits only) | The entire conversion path |
| **Critical** | Supabase project URL + publishable key, and authorization to apply the migration | Live content from the client project |
| **Critical** | Production site URL (`NEXT_PUBLIC_SITE_URL`) at build time | Absolute canonicals, OG URLs, sitemap |
| **Critical** | Deployment authorization + hosting/domain decision | Going live |
| High | Approved interior / team / work photography (+ rights & consent) | Replacing the disclosed studio artwork |
| Medium | Opening hours · phone · email · Instagram | Completing the contact surface |
| Medium | Service names/descriptions confirmation (and prices **only if** to be shown) | Final content sign-off |
| Medium | Team identities, bios, credentials | Real `/artists` profiles |
| Medium | Facilities & accessibility details | Real `/experience` content |
| Low | Journal articles approval / edits | Publishing the editorial |
| Low | CSP enforcement decision · manual screen-reader acceptance · real-user CWV endpoint | Security / accessibility sign-off |

---

## 7. Security and accessibility findings

**Security (verified):**

- Security headers present on **12/12** tested routes: `X-Content-Type-Options`,
  `Referrer-Policy`, `X-Frame-Options: DENY`, a restrictive `Permissions-Policy`,
  bare HSTS, and a CSP in **Report-Only** mode. `X-Powered-By` is removed.
- **CSP stays Report-Only** (not enforced). Enforcing it needs a nonce /
  dynamic-rendering decision that changes caching behaviour; this is an **open
  owner decision** (§6). It was **not** enabled blindly.
- `npm audit`: **0 vulnerabilities**.
- No secret or service-role key in browser code; the Supabase client is
  server-only with `persistSession: false`; `/api/health` leaks no connection
  details; the retired booking API routes return 404.
- HSTS is intentionally bare (no `includeSubDomains`, no `preload`) because
  subdomain HTTPS coverage has not been verified.

**Accessibility (verified):**

- Automated axe **WCAG 2.2 AA: 16/16 passed** on every public route, plus keyboard
  operability, focus visibility, reduced-motion and document-structure checks.
- **Manual screen-reader acceptance is NOT RUN** — automation cannot replace it.
  A checklist is provided (`production/MASTER_SCREEN_READER_CHECKLIST.md`).

---

## 8. Build and test results

All results are from the actual `package.json` scripts. Nothing was weakened.

**Authoritative gate — `npm run quality` (14 categories):**

```
total=14 pass=14 fail=0 blocked=0 notRun=0 infra=0
overall: PASS
QUALITY GATE EXIT CODE: 0
```

| # | Category | Status | Evidence |
|---|---|---|---|
| 1 | ESLint | PASS (0) | clean |
| 2 | TypeScript (`tsc --noEmit`) | PASS (0) | clean |
| 3 | Vitest unit | PASS (0) | 4 files, **25 passed** |
| 4 | Vitest integration | PASS (0) | 1 file, **3 passed** |
| 5 | API contract (live HTTP) | PASS (0) | `/api/health` 200 (`content=local`, `whatsapp=unconfigured`, no credential tokens); retired routes 404; unknown 404 |
| 6 | axe WCAG 2.2 AA (Playwright) | PASS (0) | **16 passed** |
| 7 | `npm audit` | PASS (0) | total 0 / high 0 / critical 0 |
| 8 | Security headers | PASS (0) | **12/12 routes** |
| 9 | CSP analysis | PASS (0) | mode = **report-only** |
| 10 | SEO strict | PASS (0) | 12 records, 0 errors, 0 warnings, 1 config notice |
| 11 | Responsive Playwright (9 widths) | PASS (0) | **9 passed** |
| 12 | WebGL verification | PASS (0) | **10 passed** |
| 13 | Production build (`next build`) | PASS (0) | succeeds |
| 14 | Production smoke | PASS (0) | route availability + shell + performance blocks passed |

**Additional runs (this phase):**

| Command | Result | Evidence |
|---|---|---|
| `npm run test:e2e` (full Playwright) | **127 passed** | accessibility 16 · responsive-routes 90 · smoke 12 · webgl 10 |
| `npm run search:cluster:strict` | PASS, exit 0 | **31/31** components, **FAIL 0** |
| `npm run audit:media` | READY, exit 0 | 22 inspected, 22 approved-owned, 0 placeholders, 0 broken files |

Homepage JavaScript transfer: **426.7 KiB** of the **720 KiB** budget.

**Failed:** none. **Blocked:** none in the automated suite.
**Not run (honest):** manual screen-reader acceptance; real-user Core Web Vitals
(no RUM endpoint configured).

> Note: the sandboxed shell that wraps long-running commands returns a wrapper
> exit code of 1 and prints a `TRAE Sandbox Error` for `C:\WINDOWS\FONTS\*` /
> `C:\Users\Admin\AppData\*` (a filesystem restriction **outside** the repo).
> The gate's own authoritative line reads `QUALITY GATE EXIT CODE: 0`, and
> Playwright reported `127 passed`. This wrapper behaviour is not a
> repository failure.

---

## 9. Deployment requirements

The project does **not** declare or use any hosting provider, and **nothing has
been deployed**. To go live, the owner must:

1. **Set the environment** (from `.env.example`) on the chosen host, at **build
   time**:
   - `NEXT_PUBLIC_SITE_URL` — the production origin (no trailing slash).
   - `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
   - `WHATSAPP_NUMBER` (or the Supabase `site_settings.whatsapp_number` row) —
     **server-only**, never a `NEXT_PUBLIC_*` variable.
   - Optional: `SALON_OPENING_HOURS`, `SALON_CONTACT_PHONE`,
     `SALON_CONTACT_EMAIL`, `SALON_INSTAGRAM_URL`.
2. **Apply the Supabase migration** `supabase/migrations/0001_site_content.sql`
   to the client's project and run the Supabase **Security Advisors**.
3. **Decide CSP enforcement** (Report-Only today) and, if enforcing, plan the
   nonce/dynamic-rendering change.
4. **Build & host:** `npm run build` then `npm start` on the chosen host; ensure
   HTTPS (HSTS is already sent, bare).
5. **Authorize and perform the deployment** — no deployment will happen without
   an explicit instruction.

**Environment variables must never be committed.** A service-role key must never
be used in this application at all.

---

## 10. Managing website content via the Supabase Dashboard

Once the Supabase project is configured and the migration applied, the owner can
edit published website content **directly in the Supabase Dashboard** — there is
**no public admin panel** in this application.

**How it works**

- Each public table controls one area of the site. A row is shown on the website
  only when its **`published`** column is `true` (testimonials additionally
  require `publication_permission <> 'pending'`). Set `published = false` to hide
  a row without deleting it.
- Rows are ordered on the site by the **`sort_order`** column (lower = earlier).
- The website reads these tables **read-only**, with a per-section fallback to
  the built-in verified content. If a table is empty, that section falls back to
  the local content rather than rendering empty.

**Tables → what they control**

| Table | Controls | Key columns |
|---|---|---|
| `site_settings` | Salon name, **WhatsApp number**, address, hours, contact email/phone, Instagram, Maps link | `whatsapp_number`, `opening_hours`, `contact_phone`, `contact_email`, `instagram_url`, `address_lines`, `maps_url` |
| `services` | Service menu items | `slug`, `name`, `category`, `description`, `image_path`, `image_alt`, `published`, `sort_order` |
| `gallery_items` | Lookbook images | `title`, `category`, `media_path`, `alt_text`, `orientation`, `rights_state`, `published`, `sort_order` |
| `team_members` | Artist profiles | `name`, `role`, `specialties`, `image_path`, `image_alt`, `published`, `sort_order` |
| `testimonials` | Customer quotes (currently none) | `author`, `quote`, `publication_permission`, `published` |
| `editorial_content` | Journal articles | `slug`, `title`, `body`, `published` |

**Steps in the Dashboard**

1. Open the project → **Table Editor** → choose the table.
2. Edit the value(s) or click **Insert → Insert row** to add an item.
3. Set **`published = true`** (and `sort_order`) to make it live; keep it `false`
   while drafting.
4. For **`site_settings`**, entering a valid international `whatsapp_number`
   immediately activates every WhatsApp enquiry action on the site.
5. Upload any approved image to **Storage**, then paste its public URL into the
   matching `image_path` / `media_path` column (service/gallery/team images must
   be rights-cleared — see §6, C).

**Notes**

- Only edit the **content** columns; do not change table structure or RLS
  policies without a developer.
- Content is public and read-only to visitors. Never place private data
  (personal numbers, internal notes) in these tables.
- Because the site also ships verified local fallback content, you can publish
  the website **before** populating Supabase and fill it in later, table by table.

---

## Working-tree / git safety

- Branch `main` @ `763b6de61fb740d337e4a70a5ea03fc57c44dc83` — unchanged.
- **Nothing was staged, committed, pushed, merged, rebased, reset, cleaned,
  stashed or deployed.** No `git config` change.
- All pre-existing uncommitted work is preserved on the working tree.
- No historical report was deleted. No content invented. No secret exposed. No
  test weakened.

---

**Bottom line.** The website is a complete, honest, premium presentation that is
**ready for the client to review now**. Engineering is green (14/14 gate, 127/127
browser tests, 0 vulnerabilities). The shortest path to *production-ready* is the
owner supplying the verified WhatsApp number, the Supabase credentials plus
migration authorization, the production URL, and deployment authorization —
all recorded in `production/PHASE27_OWNER_INPUT_CHECKLIST.md`, none hidden.
