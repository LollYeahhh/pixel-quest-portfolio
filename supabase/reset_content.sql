-- =============================================================================
-- Pixel Quest Portfolio · Start content from zero
--
-- Run in Supabase › SQL Editor. Deletes ALL content: profile, projects, photos,
-- journey levels and work log. This cannot be undone.
-- Keeps: skill categories, homepage sections, admin accounts, inbox messages.
--
-- Uploaded files (images, photo, CV) are NOT removed by this script:
-- delete them in Supabase › Storage › bucket "media".
-- Run migrations/002_design_fields.sql first (it creates work_log).
-- =============================================================================

begin;
delete from public.projects;
delete from public.photos;
delete from public.journey_levels;
delete from public.work_log;
delete from public.profile;
commit;
