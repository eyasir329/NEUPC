-- Add Google Calendar-compatible fields to todos.

alter table public.todos
  add column if not exists location      text,
  add column if not exists url           text,
  add column if not exists color_id      text,
  add column if not exists status        text not null default 'confirmed'
    check (status in ('confirmed', 'tentative')),
  add column if not exists visibility    text not null default 'default'
    check (visibility in ('default', 'public', 'private')),
  add column if not exists reminders     jsonb not null default '[]'::jsonb,
  add column if not exists attendees     jsonb not null default '[]'::jsonb;
