-- =============================================================================
-- Pixel Quest Portfolio · Site structure
--
-- Run this once, after schema.sql. It only adds the skill categories and the
-- homepage sections. All content (profile, projects, photos, journey, work log)
-- is filled in from the admin.
-- =============================================================================

insert into public.skills (slug, name, icon, color, description, in_dropdown, sort_order) values
  ('programming', 'Programming',      '</>', '#6ea8ff', 'Apps and websites I built end to end: Android, Flutter and PHP.', true, 1),
  ('uiux',        'UI/UX Design',     '◆',   '#ffce3a', 'Interface design for agencies, internships and my own products.', true, 2),
  ('data',        'Data Analysis',    '▤',   '#5cc56b', 'Dashboards, cleaning and insight reports.',                         true, 3),
  ('ml',          'Machine Learning', '✶',   '#ff8a4c', 'Models and experiments. Nothing published yet.',                    true, 4),
  ('photo',       'Photography',      '◉',   '#e879f9', 'Shots from campus, travel and events.',                             true, 5)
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
