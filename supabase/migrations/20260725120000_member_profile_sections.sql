-- Member profile CV sections.
--
-- Restores the sections that commit 8428901 removed along with mockData.js.
-- Those sections previously rendered hardcoded demo data with no persistence;
-- these tables give them a real home so they can be viewed and edited.
--
-- All six are member-owned rows keyed by user_id, publicly readable (they are
-- shown on the public /user/<username> profile) and writable only by the owner.

create table if not exists public.member_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  description text,
  url text,
  tags text[],
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.member_experience (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null,
  organization text,
  employment_type text,
  location text,
  start_date date,
  end_date date,
  is_current boolean not null default false,
  description text,
  skills text[],
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.member_research (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null,
  institution text,
  start_date date,
  end_date date,
  is_current boolean not null default false,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.member_publications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  venue text,
  url text,
  published_date date,
  status text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.member_references (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  designation text,
  institution text,
  email text,
  phone text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Hobbies and extracurriculars are simple string lists; they live on the
-- profile row rather than earning a table each.
alter table public.member_profiles
  add column if not exists hobbies text[],
  add column if not exists extracurriculars text[];

create index if not exists member_projects_user_id_idx on public.member_projects(user_id);
create index if not exists member_experience_user_id_idx on public.member_experience(user_id);
create index if not exists member_research_user_id_idx on public.member_research(user_id);
create index if not exists member_publications_user_id_idx on public.member_publications(user_id);
create index if not exists member_references_user_id_idx on public.member_references(user_id);

alter table public.member_projects enable row level security;
alter table public.member_experience enable row level security;
alter table public.member_research enable row level security;
alter table public.member_publications enable row level security;
alter table public.member_references enable row level security;

-- Public read: these sections appear on the public member profile page.
-- Writes go through the service role in server actions, which bypasses RLS;
-- no anon write policy is granted.
do $$
declare
  t text;
begin
  foreach t in array array[
    'member_projects',
    'member_experience',
    'member_research',
    'member_publications',
    'member_references'
  ]
  loop
    execute format(
      'drop policy if exists %I on public.%I', t || '_public_read', t
    );
    execute format(
      'create policy %I on public.%I for select using (true)',
      t || '_public_read', t
    );
  end loop;
end $$;

-- References carry contact details, so they are owner-visible only.
drop policy if exists member_references_public_read on public.member_references;
create policy member_references_owner_read on public.member_references
  for select using (user_id = auth.uid());
