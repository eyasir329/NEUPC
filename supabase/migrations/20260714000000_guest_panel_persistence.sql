-- Guest panel: persist full membership application, notice read state, notification prefs
alter table public.join_requests
  add column if not exists semester text,
  add column if not exists cgpa numeric(3,2),
  add column if not exists linkedin text,
  add column if not exists vjudge_handle text,
  add column if not exists atcoder_handle text,
  add column if not exists leetcode_handle text;

alter table public.users
  add column if not exists notification_prefs jsonb;

create table if not exists public.notice_reads (
  user_id uuid not null references public.users(id) on delete cascade,
  notice_id uuid not null references public.notices(id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (user_id, notice_id)
);

alter table public.notice_reads enable row level security;
