-- Add agenda (chronology timeline) and speakers (panel) authoring to events.
-- Both are JSON arrays consumed by the event detail UI.
--
-- agenda item shape:   { "id": text, "time": text, "title": text, "description": text, "speaker": text }
-- speaker item shape:  { "id": text, "name": text, "role": text, "avatar": text }

alter table "public"."events"
  add column if not exists "agenda" jsonb not null default '[]'::jsonb,
  add column if not exists "speakers" jsonb not null default '[]'::jsonb;
