-- =============================================================================
-- 002 · Fields the Figma design shows that the first schema did not have.
-- Run once in Supabase › SQL Editor (safe to run again).
-- It also fills them with the text from the design; edit later in the admin.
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

-- -----------------------------------------------------------------------------
-- Content from the design (only fills empty values, so your edits are kept).
-- -----------------------------------------------------------------------------
update public.profile set
  guild        = coalesce(nullif(guild, ''), 'Telkom University Purwokerto'),
  major        = coalesce(nullif(major, ''), 'Informatics'),
  skills_main  = case when skills_main  = '{}' then '{UI/UX Designer,Frontend Developer,Mobile Developer,Graphic Designer}' else skills_main end,
  skills_extra = case when skills_extra = '{}' then '{Logo,Social Media Post}' else skills_extra end
where id = 1;

update public.journey_levels set kind = 'Education' where title = 'Started Informatics' and kind = '';
update public.journey_levels set kind = 'Work', status = 'in_progress', link_label = 'View DikaFarm', link_url = '/projects/dikafarm'
  where title = 'UI Designer' and kind = '';
update public.journey_levels set kind = 'Work', link_label = 'See quests', link_url = '/projects/seven-inc'
  where title = 'UI/UX Intern' and kind = '';
update public.journey_levels set kind = 'Project', link_label = 'See quests', link_url = '/projects/desa-dukuhtengah'
  where title = 'Final project' and kind = '';
update public.journey_levels set kind = 'Work' where title = 'IT Support Intern' and kind = '';

update public.projects set screen_label = v.label from (values
  ('dikafarm', 'Catalog'), ('noto', 'Focus'), ('desa-dukuhtengah', 'Home'), ('kai-checksheet', 'Dashboard'),
  ('sayabantu', 'Customer'), ('seven-inc', 'Home'), ('is-program-web', 'Home')
) as v(slug, label) where projects.slug = v.slug and projects.screen_label = '';

update public.projects set
  client = 'DikaFarm', role = coalesce(nullif(role, ''), 'UI/UX Designer'),
  features = '{"Plant catalog | Buyers browse the nursery catalog on the website.","Order via WhatsApp | Orders go straight to the owner through WhatsApp.","Cash book | The owner records cash flow from a phone."}'
where slug = 'dikafarm' and client = '';

insert into public.work_log (company, role, period, active, sort_order)
select * from (values
  ('Bank Tabungan Negara', 'IT Support Intern',       'Nov 2026 – Present', true,  1),
  ('At the door',          'User Interface Designer', 'Oct 2024 – Present', true,  2),
  ('Seven INC.',           'UI/UX Designer Intern',   'Jul – Sep 2025',     false, 3)
) as v(company, role, period, active, sort_order)
where not exists (select 1 from public.work_log);
