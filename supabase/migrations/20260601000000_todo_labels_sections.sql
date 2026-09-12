-- Todoist-style additions to the member Daily Activity to-do system:
--   • todo_labels   — per-user reusable labels (name + color), replacing the
--     client's localStorage labels so they sync across devices.
--   • todo_sections — named sub-groups within a list, so tasks can be organised
--     under section headers (and as board columns).
--   • todos.section_id — optional section a task belongs to (within its list).
-- Labels themselves are stored on each task as part of the `todos.notes` JSON
-- (alongside subtasks/comments), so no join table is needed for attachment —
-- todo_labels is only the catalog of available labels.

-- ── Labels (catalog) ─────────────────────────────────────────────────────────
create table if not exists public.todo_labels (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  color text not null default '#9333ea',
  created_at timestamp with time zone not null default now()
);

-- ── Sections (within a list) ─────────────────────────────────────────────────
create table if not exists public.todo_sections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  list_id uuid not null references public.todo_lists(id) on delete cascade,
  name text not null,
  position integer not null default 0,
  created_at timestamp with time zone not null default now()
);

-- ── Task → section link ──────────────────────────────────────────────────────
alter table public.todos
  add column if not exists section_id uuid
    references public.todo_sections(id) on delete set null;

-- ── Indexes ──────────────────────────────────────────────────────────────────
create index if not exists idx_todo_labels_user
  on public.todo_labels (user_id);
create index if not exists idx_todo_sections_list
  on public.todo_sections (list_id, position);
create index if not exists idx_todos_section
  on public.todos (section_id);

-- ── Row-level security (defensive; access is via service-role scoped in code) ─
alter table public.todo_labels enable row level security;
alter table public.todo_sections enable row level security;

create policy "todo_labels_select_own" on public.todo_labels
  for select using (auth.uid() = user_id);
create policy "todo_labels_insert_own" on public.todo_labels
  for insert with check (auth.uid() = user_id);
create policy "todo_labels_update_own" on public.todo_labels
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "todo_labels_delete_own" on public.todo_labels
  for delete using (auth.uid() = user_id);

create policy "todo_sections_select_own" on public.todo_sections
  for select using (auth.uid() = user_id);
create policy "todo_sections_insert_own" on public.todo_sections
  for insert with check (auth.uid() = user_id);
create policy "todo_sections_update_own" on public.todo_sections
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "todo_sections_delete_own" on public.todo_sections
  for delete using (auth.uid() = user_id);

-- ── Grants ───────────────────────────────────────────────────────────────────
grant select, insert, update, delete on table public.todo_labels
  to authenticated, service_role;
grant select, insert, update, delete on table public.todo_sections
  to authenticated, service_role;
