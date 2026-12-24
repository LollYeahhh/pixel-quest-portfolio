-- =============================================================================
-- 002 · Fields the Figma design shows that the first schema did not have.
-- Run once in Supabase › SQL Editor (safe to run again).
-- Only adds columns; all content is filled in from the admin.
-- =============================================================================

-- Player page: guild, major and the two kinds of skill tree chips
-- (◆ main skills with a yellow border, ◇ extra skills with a grey border).
alter table public.profile add column if not exists guild        text   not null default '';
alter table public.profile add column if not exists major        text   not null default '';
alter table public.profile add column if not exists skills_main  text[] not null default '{}';
alter table public.profile add column if not exists skills_extra text[] not null default '{}';

-- Journey: kind ("Education", "Work", "Project"), status, optional button.
alter table public.journey_levels add column if not exists kind       text not null default '';
alter table public.journey_levels add column if not exists status     text not null default 'cleared'
  check (status in ('cleared', 'in_progress'));
alter table public.journey_levels add column if not exists link_label text not null default '';
alter table public.journey_levels add column if not exists link_url   text not null default '';

-- Projects: label in the card's window bar ("CATALOG"), client, and the
-- "What it does" features, one per item written as "Title | description".
alter table public.projects add column if not exists screen_label text   not null default '';
alter table public.projects add column if not exists client       text   not null default '';
alter table public.projects add column if not exists features     text[] not null default '{}';

-- "Where I've worked" table on the Player page and home.
create table if not exists public.work_log (
  id         uuid primary key default gen_random_uuid(),
  company    text not null,
  role       text not null default '',
  period     text not null default '',      -- e.g. "Nov 2026 – Present"
  active     boolean not null default false, -- true = ACTIVE, false = CLEARED
  sort_order int not null default 0
);
alter table public.work_log enable row level security;
grant select on public.work_log to anon, authenticated;
grant select, insert, update, delete on public.work_log to authenticated;
drop policy if exists "public read work log" on public.work_log;
create policy "public read work log" on public.work_log for select using (true);
drop policy if exists "admins write work_log" on public.work_log;
create policy "admins write work_log" on public.work_log
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
