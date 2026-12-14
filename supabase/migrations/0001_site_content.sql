-- Phase 25 — Velvet Salon and Spa website content schema.
--
-- Apply this to the CLIENT-OWNED Supabase project (Dashboard → SQL Editor, or
-- `supabase db push`). It is not applied automatically by the application and
-- no application code holds a privileged key.
--
-- Security model
--   1. Every table has Row Level Security ENABLED.
--   2. The browser-visible publishable/anon key can only SELECT rows that are
--      published. There is no insert/update/delete policy for anon at all, so a
--      public visitor cannot create services, change settings, upload media,
--      manage staff or alter publication state.
--   3. Data API exposure is explicit: RLS alone does not grant table access, so
--      SELECT is granted to `anon` and `authenticated` on purpose, and nothing
--      else is granted.
--   4. Content is edited by the owner through the Supabase Dashboard (which uses
--      the service role server-side) — there is no public admin portal.

-- ── site_settings ──────────────────────────────────────────────────────────
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  business_name text,
  whatsapp_number text,
  contact_email text,
  contact_phone text,
  address_lines text,
  opening_hours text,
  instagram_url text,
  maps_url text,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ── services ───────────────────────────────────────────────────────────────
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null,
  description text,
  image_path text,
  image_alt text,
  image_width integer,
  image_height integer,
  price_note text,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── gallery_items ──────────────────────────────────────────────────────────
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  media_path text not null,
  alt_text text not null,
  category text,
  orientation text not null default 'portrait',
  rights_state text not null default 'unverified-placeholder',
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint gallery_items_orientation_check check (orientation in ('portrait', 'landscape'))
);

-- ── team_members ───────────────────────────────────────────────────────────
create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  profile text,
  image_path text,
  image_alt text,
  specialties text[] not null default '{}',
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── testimonials ───────────────────────────────────────────────────────────
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  quotation text not null,
  attribution text,
  -- Documentary evidence that the customer agreed to publication. A testimonial
  -- without this must stay unpublished.
  publication_permission text not null default 'pending',
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── editorial_content ──────────────────────────────────────────────────────
create table if not exists public.editorial_content (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text,
  body text,
  seo_title text,
  seo_description text,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── Row Level Security ─────────────────────────────────────────────────────
alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.gallery_items enable row level security;
alter table public.team_members enable row level security;
alter table public.testimonials enable row level security;
alter table public.editorial_content enable row level security;

drop policy if exists "Public can read published site settings" on public.site_settings;
create policy "Public can read published site settings"
  on public.site_settings for select
  to anon, authenticated
  using (published = true);

drop policy if exists "Public can read published services" on public.services;
create policy "Public can read published services"
  on public.services for select
  to anon, authenticated
  using (published = true);

drop policy if exists "Public can read published gallery items" on public.gallery_items;
create policy "Public can read published gallery items"
  on public.gallery_items for select
  to anon, authenticated
  using (published = true);

drop policy if exists "Public can read published team members" on public.team_members;
create policy "Public can read published team members"
  on public.team_members for select
  to anon, authenticated
  using (published = true);

drop policy if exists "Public can read published testimonials" on public.testimonials;
create policy "Public can read published testimonials"
  on public.testimonials for select
  to anon, authenticated
  using (published = true and publication_permission <> 'pending');

drop policy if exists "Public can read published editorial content" on public.editorial_content;
create policy "Public can read published editorial content"
  on public.editorial_content for select
  to anon, authenticated
  using (published = true);

-- ── Data API grants (RLS alone does not expose a table) ────────────────────
grant select on public.site_settings to anon, authenticated;
grant select on public.services to anon, authenticated;
grant select on public.gallery_items to anon, authenticated;
grant select on public.team_members to anon, authenticated;
grant select on public.testimonials to anon, authenticated;
grant select on public.editorial_content to anon, authenticated;

-- No INSERT / UPDATE / DELETE grants are issued to anon or authenticated.
-- The owner edits content through the Supabase Dashboard (service role).

-- ── Indexes for the public read paths ──────────────────────────────────────
create index if not exists services_published_sort_idx
  on public.services (published, sort_order);
create index if not exists gallery_items_published_sort_idx
  on public.gallery_items (published, sort_order);
create index if not exists team_members_published_sort_idx
  on public.team_members (published, sort_order);
create index if not exists editorial_content_published_slug_idx
  on public.editorial_content (published, slug);

-- ── Storage (optional) ─────────────────────────────────────────────────────
-- If the owner decides to manage approved website media in Supabase Storage,
-- create a dedicated PUBLIC-READ bucket and restrict writes to authenticated
-- dashboard access only. Anonymous uploads must remain impossible:
--
--   insert into storage.buckets (id, name, public)
--   values ('website-media', 'website-media', true)
--   on conflict (id) do nothing;
--
--   create policy "Public can read website media"
--     on storage.objects for select
--     to anon, authenticated
--     using (bucket_id = 'website-media');
--
-- No storage INSERT/UPDATE/DELETE policy is granted to anon, so anonymous
-- uploads are rejected.
