# Phase 25 — Supabase security and RLS

## 1. Security model in one paragraph

Every exposed table has **Row Level Security enabled**. The browser-visible
**publishable (anon) key** can only `SELECT` rows where `published = true`. There
is **no insert/update/delete policy for `anon` at all**, so a public visitor
cannot create services, change settings, upload media, manage staff or alter
publication state. Data API exposure is **explicit**: RLS alone does not grant
table access, so `SELECT` is granted to `anon` and `authenticated` on purpose and
nothing else is granted. Content is edited by the owner through the Supabase
Dashboard (service role, server-side).

## 2. Key handling

- Only the **publishable/anon key** is read, and only from
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or the legacy
  `NEXT_PUBLIC_SUPABASE_ANON_KEY` name). See `src/lib/supabase/server.ts`.
- **No service-role or secret key** is referenced anywhere in the application, in
  `.env.example`, or in any `NEXT_PUBLIC_*` variable.
- The client is created with `persistSession: false`, `autoRefreshToken: false`,
  `detectSessionInUrl: false` — no session, cookie or token is persisted.
- There is no `@supabase/ssr`/middleware cookie handling, because the site has no
  user authentication (that helper is only needed for cookie-based sessions).

## 3. Row Level Security policies

Applied in `supabase/migrations/0001_site_content.sql`:

| Table | Policy | Rule |
|---|---|---|
| `site_settings` | *Public can read published site settings* | `using (published = true)` |
| `services` | *Public can read published services* | `using (published = true)` |
| `gallery_items` | *Public can read published gallery items* | `using (published = true)` |
| `team_members` | *Public can read published team members* | `using (published = true)` |
| `testimonials` | *Public can read published testimonials* | `using (published = true and publication_permission <> 'pending')` |
| `editorial_content` | *Public can read published editorial content* | `using (published = true)` |

All policies are `for select to anon, authenticated`. The **testimonials** policy
is deliberately stricter: a quote cannot be read publicly unless it is both
published **and** carries documented publication permission.

Each table also runs `enable row level security` and `drop policy if exists …`
before `create policy`, so the migration is idempotent and re-runnable.

## 4. Data API grants

RLS filters rows; it does not by itself expose a table through the Data API. The
migration therefore issues **explicit, minimal** grants:

```sql
grant select on public.site_settings   to anon, authenticated;
grant select on public.services        to anon, authenticated;
grant select on public.gallery_items   to anon, authenticated;
grant select on public.team_members    to anon, authenticated;
grant select on public.testimonials    to anon, authenticated;
grant select on public.editorial_content to anon, authenticated;
-- No INSERT / UPDATE / DELETE grants are issued to anon or authenticated.
```

## 5. Storage

Storage is **optional** and, if used, is documented as a dedicated
**public-read** bucket (`website-media`) with a read-only policy for
`anon, authenticated` and **no** insert/update/delete policy for `anon` — so
anonymous uploads are rejected. It is commented out until the owner decides to
manage media in Supabase.

## 6. Threats considered

| Threat | Mitigation |
|---|---|
| Anonymous content tampering | No write policy and no write grant for `anon`; RLS enabled on every table |
| Leaking unpublished/embargoed content | Select policies require `published = true`; new rows default to `published = false` |
| Publishing a quote without consent | Testimonials require `publication_permission <> 'pending'` |
| Secret key exfiltration via the bundle | Only the publishable key is referenced; no `NEXT_PUBLIC_` secret |
| Client-side trust of the number | WhatsApp number resolved server-side and passed as a prop; never from `NEXT_PUBLIC_*` |
| Backend outage taking the site down | Defensive reads fall back to verified local content; no connection details logged |

## 7. Owner actions (not code)

These require the owner's Supabase project and are therefore **OWNER REQUIRED**,
not verifiable in this repository:

- Confirm RLS is enabled and the policies above are present in the client project.
- Run the Supabase **Security Advisors** and resolve any finding.
- Verify the Data API grants match §4 and that no broad/`using (true)` policy
  exists.
- Rotate the publishable key if it was ever exposed, and never place a
  service-role key in a client-readable variable.

## 8. Honesty

No service-role key, secret, token or connection string was printed, requested or
committed while producing this work. No security check is claimed as passing for
the client's project, because that project is not present in this repository; the
schema and policies are provided for the owner to apply.
