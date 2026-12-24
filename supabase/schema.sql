-- =============================================================================
-- Pixel Quest Portfolio · Database schema (Supabase / Postgres)
--
-- How to use:
--   1. Open your Supabase project → SQL Editor → New query.
--   2. Paste this whole file and press "Run".
--   3. Then run supabase/seed.sql to fill in the starting content.
--
-- Security model:
--   - Visitors (role "anon") may READ public content and SEND contact messages.
--   - Only users listed in the `admins` table may change anything.
--     Signing up alone does NOT make someone an admin.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- Admin allowlist
-- -----------------------------------------------------------------------------

-- One row per Supabase Auth user who may use the admin dashboard.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- True when the person making the request is in the admin allowlist.
-- "security definer" lets the check read `admins` even though RLS hides it.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;


-- -----------------------------------------------------------------------------
-- Content tables
-- -----------------------------------------------------------------------------

-- Skills = the items in the "Skills ▾" dropdown on the public site.
create table if not exists public.skills (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,              -- used in URLs, e.g. "uiux"
  name        text not null,                     -- e.g. "UI/UX Design"
  icon        text not null default '◆',         -- one pixel glyph
  color       text not null default '#ffce3a',   -- accent colour (hex)
  description text not null default '',
  in_dropdown boolean not null default true,     -- false = hidden from the site
  sort_order  int not null default 0
);

-- Projects = the "quests" shown on skill pages and on the home quest board.
create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  slug        text not null unique,              -- page URL: /quests/<slug>
  type        text not null default 'Personal',  -- Agency, Internship, Thesis…
  platform    text not null default 'website'    -- drives the Website/Mobile filter
              check (platform in ('website', 'mobile')),
  skill_slugs text[] not null default '{}',      -- skill pages it appears on
  description text not null default '',
  role        text not null default '',
  period      text not null default '',
  tools       text[] not null default '{}',
  images      text[] not null default '{}',      -- public URLs; first = cover
  status      text not null default 'draft'
              check (status in ('published', 'draft', 'hidden')),
  featured    boolean not null default false,    -- big card on the home page
  show_play   boolean not null default true,     -- show the "PLAY ▶" button
  sort_order  int not null default 0,
  updated_at  timestamptz not null default now()
);

-- Photos for the Photography page.
create table if not exists public.photos (
  id         uuid primary key default gen_random_uuid(),
  url        text not null,
  caption    text not null default '',
  album      text not null default 'Campus',
  taken_on   date,
  visible    boolean not null default true,
  created_at timestamptz not null default now()
);

-- Sections of the home page that can be switched on/off and reordered.
create table if not exists public.homepage_sections (
  key         text primary key,                  -- e.g. "hero", "contact"
  label       text not null,
  description text not null default '',
  enabled     boolean not null default true,
  sort_order  int not null default 0
);

-- The single Player card / About section. Always exactly one row (id = 1).
create table if not exists public.profile (
  id                  int primary key default 1 check (id = 1),
  name                text not null default '',
  headline            text not null default '',
  bio                 text not null default '',
  photo_url           text,
  inventory           text[] not null default '{}',  -- tools shown as items
  open_to_work        boolean not null default true,
  show_cv_button      boolean not null default true,
  cv_url              text,
  mark_last_level     boolean not null default true   -- "You are here" marker
);

-- Levels on the Journey world map, in order.
create table if not exists public.journey_levels (
  id         uuid primary key default gen_random_uuid(),
  year_label text not null,                      -- e.g. "Jul 2025"
  title      text not null,                      -- e.g. "UI/UX Intern"
  place      text not null default '',           -- e.g. "Seven INC., Yogyakarta"
  sort_order int not null default 0
);

-- Messages sent from the public Contact form.
create table if not exists public.messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 120),
  email      text not null check (char_length(email) between 3 and 200),
  category   text not null default 'Just saying hi',
  body       text not null check (char_length(body) between 1 and 5000),
  is_read    boolean not null default false,
  archived   boolean not null default false,
  created_at timestamptz not null default now()
);

-- Keep projects.updated_at fresh on every edit.
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists projects_touch on public.projects;
create trigger projects_touch
  before update on public.projects
  for each row execute function public.touch_updated_at();


-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------

alter table public.admins            enable row level security;
alter table public.skills            enable row level security;
alter table public.projects          enable row level security;
alter table public.photos            enable row level security;
alter table public.homepage_sections enable row level security;
alter table public.profile           enable row level security;
alter table public.journey_levels    enable row level security;
alter table public.messages          enable row level security;

-- Table privileges. Newer Supabase projects do not grant these automatically,
-- so without them every query fails with "permission denied for table …".
-- They only open the door; the RLS policies below still decide which rows
-- each person may read or change.
grant usage on schema public to anon, authenticated;
grant select on
  public.skills, public.projects, public.photos, public.homepage_sections,
  public.profile, public.journey_levels
  to anon, authenticated;
grant insert on public.messages to anon, authenticated;
grant select on public.admins to authenticated;
grant select, insert, update, delete on
  public.skills, public.projects, public.photos, public.homepage_sections,
  public.profile, public.journey_levels, public.messages
  to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- Admins can see their own allowlist row (used to check access after login).
drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins
  for select using (user_id = auth.uid());

-- Public read rules: visitors only see what is meant to be live.
drop policy if exists "public read skills" on public.skills;
create policy "public read skills" on public.skills
  for select using (in_dropdown or public.is_admin());

drop policy if exists "public read projects" on public.projects;
create policy "public read projects" on public.projects
  for select using (status = 'published' or public.is_admin());

drop policy if exists "public read photos" on public.photos;
create policy "public read photos" on public.photos
  for select using (visible or public.is_admin());

drop policy if exists "public read sections" on public.homepage_sections;
create policy "public read sections" on public.homepage_sections
  for select using (true);

drop policy if exists "public read profile" on public.profile;
create policy "public read profile" on public.profile
  for select using (true);

drop policy if exists "public read journey" on public.journey_levels;
create policy "public read journey" on public.journey_levels
  for select using (true);

-- Anyone may send a message; only admins may read or change them.
drop policy if exists "anyone sends message" on public.messages;
create policy "anyone sends message" on public.messages
  for insert with check (is_read = false and archived = false);

drop policy if exists "admins read messages" on public.messages;
create policy "admins read messages" on public.messages
  for select using (public.is_admin());

-- Admin write rules: one "all actions" policy per table.
do $$
declare t text;
begin
  foreach t in array array[
    'skills', 'projects', 'photos', 'homepage_sections',
    'profile', 'journey_levels', 'messages'
  ] loop
    execute format('drop policy if exists "admins write %1$s" on public.%1$I', t);
    execute format(
      'create policy "admins write %1$s" on public.%1$I
         for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;


-- -----------------------------------------------------------------------------
-- Storage: one public bucket for project screens, photos, profile photo and CV
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "admins upload media" on storage.objects;
create policy "admins upload media" on storage.objects
  for insert with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "admins update media" on storage.objects;
create policy "admins update media" on storage.objects
  for update using (bucket_id = 'media' and public.is_admin());

drop policy if exists "admins delete media" on storage.objects;
create policy "admins delete media" on storage.objects
  for delete using (bucket_id = 'media' and public.is_admin());
