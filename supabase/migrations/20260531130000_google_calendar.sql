-- Per-member Google Calendar connection (opt-in, two-way sync for the
-- "Daily Activity" page). Stores the OAuth refresh token so the server can
-- read the member's calendar and mirror their tasks back to it.
--
-- This table holds secrets (refresh/access tokens) and is therefore reachable
-- only through the service-role client; RLS is enabled with no policies for the
-- `authenticated` role, and no grant is given to it.

create table if not exists public.google_calendar_connections (
  user_id uuid primary key references public.users(id) on delete cascade,
  google_email text,
  calendar_id text not null default 'primary',
  access_token text,
  refresh_token text not null,
  token_expiry timestamp with time zone,
  scope text,
  sync_enabled boolean not null default true,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

-- Link a task to the Google Calendar event it was mirrored to, so edits and
-- deletes update the same event instead of creating duplicates.
alter table public.todos
  add column if not exists gcal_event_id text;

-- ── Row-level security ───────────────────────────────────────────────────────
alter table public.google_calendar_connections enable row level security;

-- Only the service-role client (used by all server code here) may touch the
-- connection rows. No policies are created for `authenticated`, so RLS denies
-- it by default.
grant select, insert, update, delete on table public.google_calendar_connections
  to service_role;
