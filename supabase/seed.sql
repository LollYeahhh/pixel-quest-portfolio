-- =============================================================================
-- Pixel Quest Portfolio · Starting content
--
-- Run this once, after schema.sql. The text comes from the Figma design.
-- Project images are empty: upload them from the admin "Edit project" page.
-- =============================================================================

insert into public.skills (slug, name, icon, color, description, in_dropdown, sort_order) values
  ('programming', 'Programming',      '</>', '#6ea8ff', 'Apps and websites I built end to end: Android, Flutter and PHP.', true, 1),
  ('uiux',        'UI/UX Design',     '◆',   '#ffce3a', 'Interface design for agencies, internships and my own products.', true, 2),
  ('data',        'Data Analysis',    '▤',   '#5cc56b', 'Dashboards, cleaning and insight reports.',                         true, 3),
  ('ml',          'Machine Learning', '✶',   '#ff8a4c', 'Models and experiments. Nothing published yet.',                    true, 4),
  ('photo',       'Photography',      '◉',   '#e879f9', 'Shots from campus, travel and events.',                             true, 5)
on conflict (slug) do nothing;

insert into public.projects
  (title, slug, type, platform, skill_slugs, description, tools, status, featured, sort_order) values
  ('DikaFarm', 'dikafarm', 'Agency', 'website', '{uiux}',
   'A plant nursery website with a cash book, made at At.thedoor. Buyers browse the catalog and order via WhatsApp; the owner records cash flow from a phone.',
   '{Figma}', 'published', true, 1),
  ('NOTO', 'noto', 'Personal', 'mobile', '{programming,uiux}',
   'An Android app that limits chosen apps only during set hours, with a time quota. Outside those hours they are free to use.',
   '{Kotlin,Compose}', 'published', false, 2),
  ('Desa Dukuhtengah', 'desa-dukuhtengah', 'Final project', 'website', '{programming,uiux}',
   'Village service portal: residents request letters online, the admin processes them, and a WhatsApp bot answers.',
   '{Figma,PHP,Git}', 'published', false, 3),
  ('KAI Checksheet', 'kai-checksheet', 'Project based', 'mobile', '{programming,uiux}',
   'Train inspection app for KAI Daop 5 Purwokerto: mechanics fill checksheets, inspectors review, PDF reports.',
   '{Figma,Flutter}', 'published', false, 4),
  ('SayaBantu.com', 'sayabantu', 'Internship', 'website', '{uiux}',
   'Redesign of a service marketplace: a customer page and a partner page for workers.',
   '{Figma}', 'published', false, 5),
  ('Seven INC.', 'seven-inc', 'Internship', 'website', '{uiux}',
   'Redesign of the Seven INC. company profile site in Yogyakarta: business, news, careers, contact.',
   '{Figma}', 'published', false, 6),
  ('IS Program Web', 'is-program-web', 'Agency', 'website', '{uiux}',
   'Redesign of an Information Systems study program website so profile and curriculum are easier to find.',
   '{Figma}', 'published', false, 7)
on conflict (slug) do nothing;

insert into public.homepage_sections (key, label, description, enabled, sort_order) values
  ('hero',         'Hero',           'Name, intro, Player card, inventory', true,  1),
  ('quest_board',  'Quest board',    'Featured project + project cards',    true,  2),
  ('skills_strip', 'Skills strip',   'Shortcuts to the 5 skill pages',      false, 3),
  ('player',       'Player profile', 'Photo, bio, skill tree, quest log',   true,  4),
  ('world_map',    'World map',      'Journey levels',                      true,  5),
  ('photo_reel',   'Photo reel',     'Latest photography',                  false, 6),
  ('contact',      'Contact',        'Message form and channels',           true,  7)
on conflict (key) do nothing;

insert into public.profile (id, name, headline, bio, inventory) values
  (1, 'Erik Widianto', 'UI/UX + Frontend',
   'An Informatics graduate focused on UI/UX Design and Frontend Development. I design digital interfaces that are clear, easy to use, and fit what users need.',
   '{Figma,VS Code,Flutter,PHP,Git,Kotlin}')
on conflict (id) do nothing;

insert into public.journey_levels (year_label, title, place, sort_order) values
  ('2022',     'Started Informatics', 'Telkom University Purwokerto', 1),
  ('Oct 2024', 'UI Designer',         'At the door, Agency',          2),
  ('Jul 2025', 'UI/UX Intern',        'Seven INC., Yogyakarta',       3),
  ('2026',     'Final project',       'Dukuhtengah Village System',   4),
  ('Nov 2026', 'IT Support Intern',   'Bank Tabungan Negara',         5);
