-- Extend personal_events with the full set of Google Calendar event fields.

alter table public.personal_events
  -- Multi-day: end date (inclusive). Null = single day.
  add column if not exists end_date date,

  -- Recurrence rule (RRULE string, e.g. "FREQ=WEEKLY;BYDAY=MO,WE")
  add column if not exists recurrence text,

  -- Google Calendar event colour id (1-11) or null = calendar default
  add column if not exists color_id text,

  -- confirmed | tentative | cancelled
  add column if not exists status text not null default 'confirmed'
    check (status in ('confirmed', 'tentative', 'cancelled')),

  -- default | public | private | confidential
  add column if not exists visibility text not null default 'default'
    check (visibility in ('default', 'public', 'private', 'confidential')),

  -- Whether attendees can see each other (Google "guests can see other guests")
  add column if not exists guests_can_see_other_guests boolean not null default true,

  -- URL / link attached to the event
  add column if not exists url text,

  -- JSON array of reminder objects: [{ method: 'email'|'popup', minutes: number }]
  add column if not exists reminders jsonb not null default '[]'::jsonb,

  -- JSON array of attendee objects: [{ email: text, name: text, optional: bool }]
  add column if not exists attendees jsonb not null default '[]'::jsonb,

  -- Google Meet / conference link (stored after Google creates it)
  add column if not exists conference_link text;
