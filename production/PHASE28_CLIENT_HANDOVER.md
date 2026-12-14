# Phase 28 — Client handover guide

Velvet Salon and Spa — website owner's guide.

This is the plain-language guide for the owner. It explains what the website
does, how it works for your customers, and how you keep the content up to date
yourself. It contains **no passwords, keys or secret values**.

A companion technical document, `production/PHASE28_FINAL_LAUNCH_REPORT.md`,
records the verification results for the development team.

---

## 1. Website overview

Your website is a **premium marketing website** for Velvet Salon and Spa. It is
not an online booking system. It presents the salon beautifully and gives every
visitor one clear, effortless way to reach you: **a WhatsApp message they send
themselves**.

- Built with Next.js and hosted as a standard website.
- Content lives in your own **Supabase** project, which you edit through the
  Supabase Dashboard.
- There is **no customer account, no payment system and no booking engine** — by
  design, so the site stays simple and low-maintenance.
- Current status: the website is **complete and ready to review**, but it is not
  yet live because a few details only you can provide are still outstanding
  (see §8). Until then the enquiry buttons show a polite "not yet available"
  message instead of a broken link.

---

## 2. Public pages and what each one is for

| Page | Address | Purpose |
|---|---|---|
| Home | `/` | The main introduction: your promise, services, lookbook, artists and the enquiry section. |
| The Studio | `/about` | Who you are and the experience you offer. |
| Services | `/services` | The service menu, grouped and filterable. |
| Lookbook | `/gallery` | A visual gallery, filterable, with a full-screen viewer. |
| Artists | `/artists` | The team. **Currently shows role placeholders** until you confirm real names and photos. |
| Experience | `/experience` | What a visit feels like, arrival to finish, plus your address. |
| Journal | `/journal` | Editorial articles. **Currently draft previews** until you approve them. |
| Contact | `/contact` | How to reach you, the enquiry form, and visiting information. |
| Privacy | `/privacy` | Explains that enquiries go through WhatsApp and the site stores nothing. |

Navigation works on both desktop and mobile (a menu button opens the mobile
navigation, and a small bar at the bottom of mobile screens offers the enquiry
button).

---

## 3. How the WhatsApp enquiry works

When a customer taps any enquiry button, their own WhatsApp opens with a
**ready-written message** they can review and send. The messages are specific to
context — for example:

- From the home page: *"Hello, I would like to enquire about your salon services."*
- From a service: *"Hello, I would like to know more about Signature cut."*
- From the contact page: *"Hello, I would like to contact the studio."*

Important details to understand:

- The website **does not send anything itself**. It only prepares the message.
  The customer sends it from their own WhatsApp.
- Nothing is stored on the website — no enquiry form data, no email address, no
  personal details. This is why the site is simple and private.
- The website can only show these buttons once **your verified WhatsApp number**
  has been added (§8). Until then it shows an honest "not yet available" note
  rather than a broken link.

---

## 4. How to update your content (Supabase Dashboard)

Your website reads its content from your own **Supabase** project. You edit it
in a browser — no coding required.

**The rule that controls everything:** a row appears on the website only when its
**`published`** switch is set to **true**. Keep it `false` while you are drafting.

**Step by step**

1. Go to `supabase.com`, sign in, and open your Velvet Salon and Spa project.
2. Open **Table Editor** and choose the table you want (see the list below).
3. Edit a value by clicking the cell, or add a new item with **Insert → Insert row**.
4. Set **`published`** to `true` when it is ready to appear, and set
   **`sort_order`** to control the order (lower appears first).
5. Refresh your website to see the change.

---

## 5. Which content fields you can maintain

| Table | What it controls | Useful fields |
|---|---|---|
| `site_settings` | Salon name, **WhatsApp number**, address, opening hours, contact email/phone, Instagram, Google Maps link | `whatsapp_number`, `opening_hours`, `contact_phone`, `contact_email`, `instagram_url`, `address_lines`, `maps_url` |
| `services` | The service menu | `name`, `category`, `description`, `image_path`, `image_alt`, `published`, `sort_order` |
| `gallery_items` | The lookbook images | `title`, `category`, `media_path`, `alt_text`, `orientation`, `published`, `sort_order` |
| `team_members` | Artist profiles | `name`, `role`, `profile`, `specialties`, `image_path`, `image_alt`, `published`, `sort_order` |
| `testimonials` | Customer quotes (none published yet) | `quotation`, `attribution`, `publication_permission`, `published` |
| `editorial_content` | Journal articles | `title`, `excerpt`, `body`, `published` |

**The single most important field:** the **`whatsapp_number`** in `site_settings`.
Enter your number in full international form, **digits only** — for example
`91XXXXXXXXXX` (country code first, no `+`, no spaces, no dashes). The moment it
is saved, every enquiry button on the site starts working.

**A note on images.** The site currently shows its own original artwork (clearly
labelled "Original studio artwork"). If you would like real photographs of your
salon, team or work, upload them to Supabase **Storage** and paste their public
links into the matching `image_path` / `media_path` columns. Please only use
photographs you own or have permission to publish, and get consent from anyone
who appears in them.

---

## 6. How to request future website updates

Content edits (services, gallery, hours, team, articles, your WhatsApp number)
you can do yourself through Supabase — see §4 and §5.

For anything beyond content — new pages, layout changes, new features, or design
work — contact the website developer:

- **AESTHENIXtech** — https://aesthenixtech.com (credited in the website footer).

Please describe the change, the page it affects, and (if relevant) any text or
images to use. Keep urgent production issues separate from routine requests.

---

## 7. Hosting and domain

- **Current status:** the website is **not deployed** and **no domain is
  connected**. Nothing has been published yet.
- **Hosting:** a production container image is prepared (a `Dockerfile` that runs
  the website with `next start`). This runs on any standard container host, so
  you are not locked in to one provider. No hosting plan has been purchased.
- **Domain:** none chosen. When you are ready, you will need a domain name and an
  HTTPS certificate (most hosts provide HTTPS automatically).
- **Going live** requires: the WhatsApp number, your Supabase project details, a
  production web address, and your authorisation to deploy. Until all of those
  are in place, the site stays in review mode.

---

## 8. What we still need from you (before launch)

1. **Your WhatsApp number** — full international format, digits only.
2. **Your Supabase project details** — the project URL and its *publishable*
   (browser-safe) key — and permission to create the content tables.
3. **Your production web address** (domain) — so links, sitemap and search
   results use the correct address.
4. **Authorisation to deploy** and a hosting/domain decision.
5. **Content you would like to confirm or add:** opening hours, phone number,
   email, Instagram link, service descriptions, team names and biographies, any
   testimonials, and approved photographs.
6. **Any approved edits to the draft journal articles** (or approval to publish
   them as they are).

For each item, what to send and where it goes is listed in
`production/PHASE27_OWNER_INPUT_CHECKLIST.md`.

---

## 9. Important maintenance notes

- **Never paste secret keys into the tables.** Only the *publishable* key belongs
  in the website setup; a *service-role* or secret key must never appear on the
  website or in the content tables.
- **Content in these tables is public.** Do not put private notes, personal phone
  numbers or internal information there.
- **Nothing to back up on the website itself** — it stores no customer data. Your
  Supabase project holds your content, and Supabase keeps its own backups.
- **No booking system to manage.** All enquiries arrive in your normal WhatsApp.
- **The draft journal articles and placeholder artist profiles are marked as
  drafts/previews** and are hidden from search engines until you approve them.
- **If you want search engines to index the site optimally**, the production web
  address (§8, item 3) must be set before the site is built for release.
