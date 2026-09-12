-- Tracks which resources a user has marked complete.
create table if not exists public.resource_completions (
  user_id uuid not null references public.users(id) on delete cascade,
  resource_id uuid not null references public.resources(id) on delete cascade,
  completed_at timestamp with time zone not null default now(),
  primary key (user_id, resource_id)
);

alter table public.resource_completions enable row level security;

create index if not exists idx_resource_completions_user
  on public.resource_completions (user_id, completed_at desc);

create policy "resource_completions_select_own"
  on public.resource_completions for select
  using (auth.uid() = user_id);

create policy "resource_completions_insert_own"
  on public.resource_completions for insert
  with check (auth.uid() = user_id);

create policy "resource_completions_delete_own"
  on public.resource_completions for delete
  using (auth.uid() = user_id);

grant select, insert, delete on table public.resource_completions to authenticated;
grant select, insert, delete on table public.resource_completions to service_role;
