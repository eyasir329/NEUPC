-- Personal to-do lists, tasks (with recurrence), and per-occurrence completions
-- for the member "Daily Activity / Todo List" page. All data is per-user.

-- ── Lists (a.k.a. groups) ────────────────────────────────────────────────────
create table if not exists public.todo_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  tone text not null default 'blue',
  position integer not null default 0,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

-- ── Tasks ────────────────────────────────────────────────────────────────────
create table if not exists public.todos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  list_id uuid references public.todo_lists(id) on delete set null,
  title text not null,
  notes text,
  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high')),
  start_date date,
  due_time text,
  recurrence jsonb,
  exclusions date[] not null default '{}',
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

-- ── Per-occurrence completions ───────────────────────────────────────────────
create table if not exists public.todo_completions (
  todo_id uuid not null references public.todos(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  occurrence_date date not null,
  completed_at timestamp with time zone not null default now(),
  primary key (todo_id, occurrence_date)
);

-- ── Indexes ──────────────────────────────────────────────────────────────────
create index if not exists idx_todo_lists_user
  on public.todo_lists (user_id, position);
create index if not exists idx_todos_user
  on public.todos (user_id);
create index if not exists idx_todo_completions_user
  on public.todo_completions (user_id, occurrence_date desc);

-- ── Row-level security ───────────────────────────────────────────────────────
-- This app authenticates with NextAuth and performs all access through the
-- service-role client (scoped by user_id in code). RLS + own-row policies are
-- defensive, matching public.resource_completions.
alter table public.todo_lists enable row level security;
alter table public.todos enable row level security;
alter table public.todo_completions enable row level security;

create policy "todo_lists_select_own" on public.todo_lists
  for select using (auth.uid() = user_id);
create policy "todo_lists_insert_own" on public.todo_lists
  for insert with check (auth.uid() = user_id);
create policy "todo_lists_update_own" on public.todo_lists
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "todo_lists_delete_own" on public.todo_lists
  for delete using (auth.uid() = user_id);

create policy "todos_select_own" on public.todos
  for select using (auth.uid() = user_id);
create policy "todos_insert_own" on public.todos
  for insert with check (auth.uid() = user_id);
create policy "todos_update_own" on public.todos
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "todos_delete_own" on public.todos
  for delete using (auth.uid() = user_id);

create policy "todo_completions_select_own" on public.todo_completions
  for select using (auth.uid() = user_id);
create policy "todo_completions_insert_own" on public.todo_completions
  for insert with check (auth.uid() = user_id);
create policy "todo_completions_delete_own" on public.todo_completions
  for delete using (auth.uid() = user_id);

-- ── Grants ───────────────────────────────────────────────────────────────────
grant select, insert, update, delete on table public.todo_lists
  to authenticated, service_role;
grant select, insert, update, delete on table public.todos
  to authenticated, service_role;
grant select, insert, delete on table public.todo_completions
  to authenticated, service_role;
