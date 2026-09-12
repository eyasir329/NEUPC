-- Tracks comments on bootcamp lessons and practice exams
create table if not exists public.lesson_comments (
  id uuid not null default gen_random_uuid() primary key,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  parent_id uuid references public.lesson_comments(id) on delete cascade,
  content text not null,
  is_approved boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table public.lesson_comments enable row level security;

create index if not exists idx_lesson_comments_lesson_id
  on public.lesson_comments (lesson_id, created_at asc);

create policy "lesson_comments_select_all"
  on public.lesson_comments for select
  using (true);

create policy "lesson_comments_insert_own"
  on public.lesson_comments for insert
  with check (auth.uid() = user_id);

create policy "lesson_comments_update_own"
  on public.lesson_comments for update
  using (auth.uid() = user_id);

create policy "lesson_comments_delete_own"
  on public.lesson_comments for delete
  using (auth.uid() = user_id);

grant select, insert, update, delete on table public.lesson_comments to anon, authenticated, service_role;
