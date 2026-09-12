-- ─────────────────────────────────────────────────────────────────────────────
-- Batch lifecycle: fix missing enum value, add RLS, indexes, and batch history
-- ─────────────────────────────────────────────────────────────────────────────

-- 1. Add 'pending' to enrollment_status enum (was missing; code references it)
alter type public.enrollment_status add value if not exists 'pending';

-- 2. RLS + indexes for bootcamp_mentors (the previous migration only created the table)
alter table public.bootcamp_mentors enable row level security;

create index if not exists idx_bootcamp_mentors_bootcamp
  on public.bootcamp_mentors (bootcamp_id);

create index if not exists idx_bootcamp_mentors_user
  on public.bootcamp_mentors (user_id);

-- Admins can do anything; mentors/members read-only
create policy "admin_all_bootcamp_mentors"
  on public.bootcamp_mentors
  for all
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.user_id = auth.uid() and r.name = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.user_id = auth.uid() and r.name = 'admin'
    )
  );

create policy "authenticated_read_bootcamp_mentors"
  on public.bootcamp_mentors
  for select
  to authenticated
  using (true);

-- 3. RLS policies for learning_activity_daily (missing from original migration)
create policy "users_own_learning_activity"
  on public.learning_activity_daily
  for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "admin_read_all_learning_activity"
  on public.learning_activity_daily
  for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.user_id = auth.uid() and r.name = 'admin'
    )
  );

-- 4. batch_history table — tracks archived batches linked to their successors
create table if not exists public.batch_history (
  id uuid primary key default gen_random_uuid(),
  source_bootcamp_id uuid not null references public.bootcamps(id) on delete cascade,
  new_bootcamp_id uuid references public.bootcamps(id) on delete set null,
  archived_at timestamptz not null default now(),
  archived_by uuid references public.users(id) on delete set null,
  -- snapshot of key stats at the time of archiving
  enrollment_total integer not null default 0,
  enrollment_active integer not null default 0,
  enrollment_completed integer not null default 0,
  enrollment_cancelled integer not null default 0,
  graduated_count integer not null default 0,
  total_lessons integer not null default 0,
  batch_info text,
  start_date date,
  end_date date
);

alter table public.batch_history enable row level security;

create index if not exists idx_batch_history_source
  on public.batch_history (source_bootcamp_id);

create index if not exists idx_batch_history_new
  on public.batch_history (new_bootcamp_id);

create policy "admin_all_batch_history"
  on public.batch_history
  for all
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.user_id = auth.uid() and r.name = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.user_id = auth.uid() and r.name = 'admin'
    )
  );

-- 5. bootcamps already has RLS policies (bootcamps_admin_all, bootcamps_select_published)
--    created in the base schema migration — no action needed here.
