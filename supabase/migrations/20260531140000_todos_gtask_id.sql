-- Link a NEUPC to-do to the Google *Task* it was mirrored to (separate from
-- gcal_event_id, which links the same todo to its Google Calendar *event*). The
-- Tasks API has no extended-properties, so the id must be stored to dedupe and
-- to update completion state.
alter table public.todos
  add column if not exists gtask_id text;
