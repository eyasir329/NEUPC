-- Advisor panel: persist advisory notes to the database
create table if not exists public.advisor_notes (
  id uuid primary key default gen_random_uuid(),
  advisor_id uuid not null references public.users(id) on delete cascade,
  text text not null,
  tag text not null default 'Strategy',
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists advisor_notes_advisor_id_idx
  on public.advisor_notes (advisor_id, pinned desc, created_at desc);

alter table public.advisor_notes enable row level security;
