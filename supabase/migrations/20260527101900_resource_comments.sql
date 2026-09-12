-- Tracks comments on learning resources
create table if not exists public.resource_comments (
  id uuid not null default gen_random_uuid() primary key,
  resource_id uuid not null references public.resources(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  parent_id uuid references public.resource_comments(id) on delete cascade,
  content text not null,
  is_approved boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table public.resource_comments enable row level security;

-- Indexing for fast retrieval of comments on a specific resource
create index if not exists idx_resource_comments_resource_id
  on public.resource_comments (resource_id, created_at asc);

-- RLS policies
create policy "resource_comments_select_all"
  on public.resource_comments for select
  using (true);

create policy "resource_comments_insert_own"
  on public.resource_comments for insert
  with check (auth.uid() = user_id);

create policy "resource_comments_update_own"
  on public.resource_comments for update
  using (auth.uid() = user_id);

create policy "resource_comments_delete_own"
  on public.resource_comments for delete
  using (auth.uid() = user_id);

grant select, insert, update, delete on table public.resource_comments to anon, authenticated, service_role;
