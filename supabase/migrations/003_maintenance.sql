-- =============================================================================
-- 003 · Maintenance switch (Admin › Homepage › Website status).
-- Run once in Supabase › SQL Editor (safe to run again).
-- When on, every public page shows the maintenance screen; /admin keeps working.
-- Stored on the single profile row, which already has public-read / admin-write rules.
-- =============================================================================
alter table public.profile add column if not exists maintenance boolean not null default false;
