-- Upcoming competitive-programming contests fetched from the clist.by API
-- (Codeforces, AtCoder, LeetCode, CodeChef, ...). This is a global, read-only
-- feed for members; it is kept separate from public.contests, which holds the
-- club's own contests (registration, participants, countdown). Rows are synced
-- by the service-role client and deduplicated on the upstream clist contest id.

create table if not exists public.external_contests (
  id uuid primary key default gen_random_uuid(),
  clist_id bigint not null unique,
  platform text not null,
  resource text,
  name text not null,
  url text,
  start_time timestamp with time zone not null,
  end_time timestamp with time zone,
  duration_seconds integer,
  synced_at timestamp with time zone not null default now(),
  created_at timestamp with time zone not null default now()
);

create index if not exists idx_external_contests_start
  on public.external_contests (start_time);
create index if not exists idx_external_contests_platform_start
  on public.external_contests (platform, start_time);

-- ── Row-level security ───────────────────────────────────────────────────────
-- Writes happen only through the service-role client (the clist sync). Reads
-- are public, non-sensitive contest schedules.
alter table public.external_contests enable row level security;

create policy "external_contests_select_all" on public.external_contests
  for select using (true);

-- ── Grants ───────────────────────────────────────────────────────────────────
grant select on table public.external_contests to anon, authenticated;
grant select, insert, update, delete on table public.external_contests
  to service_role;
