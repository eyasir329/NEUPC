-- Per-occurrence subtask lists for recurring todos.
-- A recurring todo is one row expanded into many calendar occurrences; sharing a
-- single subtasks array leaks edits across dates. This column holds an
-- independent subtask list per occurrence date:
--   { "YYYY-MM-DD": [ { "id": "...", "title": "...", "completed": false }, ... ] }
-- `todos.subtasks` remains the template that seeds a new occurrence's list.
alter table public.todos
  add column if not exists occurrence_subtasks jsonb not null default '{}'::jsonb;
