-- Add columns present on remote but missing locally

alter table public.bootcamps
  add column if not exists page_html text,
  add column if not exists subtitle text,
  add column if not exists category text,
  add column if not exists difficulty text;

alter table public.member_profiles
  add column if not exists facebook text,
  add column if not exists x_handle text;

create table if not exists public.member_statistics (
  id uuid primary key default gen_random_uuid(),
  member_id uuid references public.users(id) on delete cascade,
  codeforces_rating integer,
  codeforces_handle text,
  vjudge_handle text,
  atcoder_handle text,
  leetcode_handle text,
  total_solved integer default 0,
  contests_participated integer default 0,
  updated_at timestamp with time zone default now(),
  last_sync_at timestamp with time zone
);
