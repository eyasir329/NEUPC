-- Add multi-timeline event scheduler support to events
--
-- timeline item shape: { "id": text, "title": text, "start_date": text, "end_date": text, "location": text }

alter table "public"."events"
  add column if not exists "timeline" jsonb not null default '[]'::jsonb;
