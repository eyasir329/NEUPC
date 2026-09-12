-- Personal calendar events for the member Daily Activity page.
-- These are user-created events (not todos) that sync two-way with Google Calendar.

create table if not exists public.personal_events (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.users(id) on delete cascade,
  title       text not null,
  description text,
  location    text,
  event_date  date not null,
  start_time  text,        -- HH:MM (24h), null = all-day
  end_time    text,        -- HH:MM (24h), null = all-day / open-ended
  gcal_event_id text,      -- mirrored Google Calendar event id
  gcal_synced_at timestamp with time zone,
  created_at  timestamp with time zone not null default now(),
  updated_at  timestamp with time zone not null default now()
);

create index if not exists idx_personal_events_user
  on public.personal_events (user_id, event_date);

create unique index if not exists idx_personal_events_gcal
  on public.personal_events (user_id, gcal_event_id)
  where gcal_event_id is not null;

alter table public.personal_events enable row level security;

create policy "personal_events_select_own" on public.personal_events
  for select using (auth.uid() = user_id);
create policy "personal_events_insert_own" on public.personal_events
  for insert with check (auth.uid() = user_id);
create policy "personal_events_update_own" on public.personal_events
  for update using (auth.uid() = user_id);
create policy "personal_events_delete_own" on public.personal_events
  for delete using (auth.uid() = user_id);
