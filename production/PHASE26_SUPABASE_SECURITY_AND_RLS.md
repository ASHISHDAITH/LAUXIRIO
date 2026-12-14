# Phase 26 — Supabase security & RLS (26C)

This report states the security model of the client-owned Supabase integration
and what Phase 26 verified. It reflects the actual migration
(`supabase/migrations/0001_site_content.sql`) and client
(`src/lib/supabase/server.ts`). **No production database change was made and the
migration was not applied from this repository.**

## 1. Security model (as implemented)

1. **RLS enabled on every exposed table.**
   `alter table … enable row level security;` is issued for `site_settings`,
   `services`, `gallery_items`, `team_members`, `testimonials` and
   `editorial_content`. No table in the exposed `public` schema is left
   unprotected.

2. **Narrow SELECT policies only.**
   Each table has exactly one policy: `for select to anon, authenticated using
   (published = true)`. `testimonials` additionally requires
   `publication_permission <> 'pending'`, so a testimonial without documentary
   publication permission cannot be read even if `published` were set.
   There is **no** insert / update / delete policy for `anon` or `authenticated`
   on any table.

3. **Grants are separate from RLS.**
   Because RLS does not itself grant table access, `grant select` is issued
   explicitly to `anon, authenticated` — and **nothing else is granted**. No
   `insert`, `update` or `delete` grant exists for either role.

4. **Public writes are impossible.** With no write policy and no write grant, the
   publishable/anon key cannot create services, change settings, upload media,
   manage staff or alter publication state. Management happens in the Supabase
   Dashboard using the service role server-side — there is **no admin panel** in
   the website.

5. **No anonymous uploads.** Storage is optional and, if enabled, the SQL comment
   specifies a public-read bucket with a SELECT policy for `anon, authenticated`
   and **no** storage insert/update/delete policy for `anon`.

## 2. Key handling

- Only the **publishable/anon** key is read, from a `NEXT_PUBLIC_` variable — the
  correct place for a key that is designed to be browser-visible and is protected
  by RLS.
- A **service-role / secret key is never referenced**: the module contains no
  privileged code path and is designed to fail closed (return `null`) rather than
  bypass RLS.
- No secret is ever placed in a `NEXT_PUBLIC_` variable, printed, logged or
  committed. `/api/health` returns only coarse states and never the URL/host/key.
- **No `SECURITY DEFINER` functions** and no views are defined; the schema has no
  `security_invoker` concern because there are no views.

## 3. What Phase 26 did and did not do

- **Did:** re-read the migration and client, confirm they match the brief's
  model (RLS on every exposed table, SELECT-only public policy, grants separate
  from RLS, no anonymous writes, publishable key only), and record the security
  posture here and in `PHASE26_SUPABASE_CONTENT_INTEGRATION.md`.
- **Did not:** add `@supabase/ssr`; create a new Supabase project; weaken,
  loosen or drop any policy; add any table; change grants; apply the migration to
  a production database; enable any public write path.

## 4. Owner steps to close this item

The owner must, in the client-owned Supabase project:

1. Apply `supabase/migrations/0001_site_content.sql` (Dashboard → SQL Editor, or
   `supabase db push`) after review.
2. Run the Supabase **Security Advisors** and confirm no missing-RLS warnings.
3. Confirm the **Data API expose** setting for the six tables matches the
   intended public-read surface.
4. Populate and `published = true` only permission-cleared rows; leave
   `testimonials.publication_permission = 'pending'` until permission exists.
5. Supply `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   (and, if used, the name-only `.env` values) so the site can read them.

## 5. Verification evidence

- `supabase/migrations/0001_site_content.sql` — RLS enablement (lines 113–118),
  SELECT policies (120–154), grants (157–162), explicit "no write grants"
  (164–165), indexes (168–175), storage note (177–192).
- `src/lib/supabase/server.ts` — publishable-key-only reader, `null` on
  unconfigured/misconfigured, `persistSession: false`.
- Runtime: `/api/health` reports `content=local`, `whatsapp=unconfigured`, and
  the API-contract check confirms no URL/host/credential tokens appear in the
  response.

**Status: the migration is authored and review-ready but NOT applied; the
project is NOT configured. Recorded as OWNER REQUIRED — not reported as live.**
