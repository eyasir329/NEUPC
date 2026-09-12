-- Backup table was fully exposed to anon/authenticated roles; lock it down.
-- No policies are added on purpose: only the service role should read it.
alter table public.roadmaps_content_backup_20260711 enable row level security;
