# Phase 27 — Owner input checklist

Velvet Salon and Spa · Monday delivery sprint · Items that **only the client /
owner can supply or approve**.

Everything the engineering team could complete has been completed and verified
(see `production/PHASE27_FINAL_HANDOVER.md`). The website is **client-review-ready**
now. It can only become **production-ready** once the items below are provided.

> Nothing in this list has been invented, guessed or pre-filled. Each value is
> left empty on purpose until the owner confirms it.

---

## A. Blocking the primary conversion path (highest priority)

| # | Item | Why it is needed | Where it goes | Blocks |
|---|---|---|---|---|
| A1 | **Verified WhatsApp number** in full international format (country code + number, digits only, no `+`, spaces, brackets or dashes — e.g. `91XXXXXXXXXX`) | The entire website converts through a WhatsApp click-to-chat link. With no verified number every enquiry action shows the honest "not configured" state. | Preferred: the public `site_settings.whatsapp_number` record in the client Supabase project. Fallback: the server-only `WHATSAPP_NUMBER` environment variable. | Every enquiry action (nav, hero, services, lookbook, artists, contact, footer, mobile bar, composer). |

## B. Content that is honestly withheld until the owner confirms it

These are visible on the site today only as **honest placeholders / withheld
states** (no fabricated values). Each becomes real only when the owner supplies
the fact.

| # | Item | Current honest state on the site | What to send |
|---|---|---|---|
| B1 | **Opening hours** | "Confirmed public opening hours have not been supplied" (contact page + footer) | e.g. `Mon–Sun, 10:00–20:00` (or per-day). Go to `SALON_OPENING_HOURS` / Supabase `site_settings.opening_hours`. |
| B2 | **Telephone number** | Not shown | International format. Goes to `SALON_CONTACT_PHONE` / Supabase `site_settings.contact_phone`. |
| B3 | **Public contact email** (optional) | Not shown | `SALON_CONTACT_EMAIL` / Supabase `site_settings.contact_email`. |
| B4 | **Instagram / social profile link** (optional) | Not shown | Full profile URL. `SALON_INSTAGRAM_URL` / Supabase `site_settings.instagram_url`. |
| B5 | **Service names & descriptions** | Six descriptive service entries (Signature cut, Dimensional colour, Hair & scalp ritual, Grooming ritual, Bridal & occasion beauty, Personal consultation) — **no prices, no timings** shown | Confirm the names/descriptions, or supply final wording. |
| B6 | **Service prices / timings** | Deliberately **not displayed** ("By consultation · Timing and price confirmed with the salon") | Send the prices/timings **only if** the owner wants them published. Nothing is shown by default. |
| B7 | **Team identities, roles & biographies** | `/artists` shows "Profile in progress" with role labels (Hair artist / Colour artist / Beauty artist) clearly marked **illustrative, not confirmed staff** | Names, confirmed roles, bios, qualifications, availability. |
| B8 | **Testimonials / reviews** | **None shown anywhere** | Real, consented quotes + permission. The Supabase `testimonials` table exists but is empty and additionally requires `publication_permission <> 'pending'`. |
| B9 | **Studio facilities & accessibility details** | `/experience`: "Studio facilities and accessibility information will be added after they are confirmed." | Facilities list and accessibility notes. |
| B10 | **Journal / editorial articles** | Three **draft previews**, `noindex`, "Publication date pending" — no expert credentials claimed | Approve, edit or withdraw the drafts; supply author/credential info if publishing. |
| B11 | **Business name & address confirmation** | Name + Seawoods West address as recorded in `src/config/business.ts`. The Maps link is an **address search**, not a verified place pin. | Confirm spelling; supply a verified Google Place ID / share link if desired. |

## C. Approved photography (replaces the current original studio artwork)

| # | Item | Current state | What to send |
|---|---|---|---|
| C1 | **Interior / premises photographs** | All 22 public image placements are **original project-owned SVG artwork** (`public/media/original/`), clearly disclosed as "Original studio artwork", **not** real photography or the actual premises. | Real photographs of the salon, with a statement that the owner holds the rights / releases. |
| C2 | **Team / artist photographs** | Illustrative artwork, marked "Illustrative artwork" | Real headshots + written consent from the people pictured. |
| C3 | **Work / service result photographs** | Illustrative artwork | Real client-work photographs + model release where a person is identifiable. |
| C4 | **Rights & consent evidence** | Not required for the shipped original artwork; **will be required** for any real photo | Written confirmation of ownership / licence and, for people, consent to publish. |

> The site must **not** describe the current artwork as real photography, staff,
> premises or a client result. That disclosure stays until real, rights-cleared
> media is supplied.

## D. Backend configuration (Safe to send: the anon/publishable key only)

| # | Item | Why | Notes |
|---|---|---|---|
| D1 | **Supabase project URL** (`NEXT_PUBLIC_SUPABASE_URL`) | Enables live content reads from the client-owned project | Safe to share; it is public. |
| D2 | **Supabase publishable / anon key** (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) | Browser-safe, protected by RLS | **Never** send a service-role or secret key. |
| D3 | **Authorization to apply the migration** `supabase/migrations/0001_site_content.sql` | Creates the six read-only content tables | Not applied from this repository without explicit authorization. |
| D4 | **Authorization to run Supabase Security Advisors** and confirm grants | Verifies RLS + anonymous read-only access | Should be done in the Supabase Dashboard. |

## E. Security, accessibility & release

| # | Item | Why | Notes |
|---|---|---|---|
| E1 | **CSP enforcement decision** | Content-Security-Policy currently ships **Report-Only**; enforcing it needs a nonce / dynamic-rendering decision that changes caching behaviour | Owner decision required before enforcement. |
| E2 | **Manual screen-reader acceptance** | Automated axe (WCAG 2.2 AA) passes 16/16, but automation cannot replace a human screen-reader pass | Run `production/MASTER_SCREEN_READER_CHECKLIST.md`. |
| E3 | **Production site URL** (`NEXT_PUBLIC_SITE_URL`) | Must be set at **build time** for absolute canonicals, Open Graph URLs and the sitemap | Until set, canonicals/sitemap are omitted (honest, no host invented). |
| E4 | **Deployment authorization + hosting/domain** | No deployment has been performed and none will be without explicit instruction | Decide host + domain; then set the environment variables. |
| E5 | **Real-user Core Web Vitals** (optional) | No RUM endpoint is configured, so field data is **not measured** | Point `NEXT_PUBLIC_WEB_VITALS_ENDPOINT` at a collector to measure. |

---

## Quick "minimum to go live" set

If the owner wants the shortest path to a production-ready launch, supply at
minimum:

1. **A1** — the verified WhatsApp number.
2. **D1 + D2** — Supabase URL + publishable key (and **D3** authorization to apply the migration).
3. **E3** — the production site URL.
4. **E4** — authorization to deploy + hosting/domain decision.

Items B, C and E1/E2 improve quality and completeness but do not block a
client-review of the finished website — the site already handles every one of
them with an honest, non-fabricated state.
