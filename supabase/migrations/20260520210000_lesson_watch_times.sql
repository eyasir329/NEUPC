-- Add per-lesson watch time breakdown to learning_activity_daily.
-- lesson_watch_times is a JSONB map of lesson_id (text) -> cumulative seconds watched that day.

alter table "public"."learning_activity_daily"
  add column if not exists "lesson_watch_times" jsonb not null default '{}';

-- Update the atomic RPC to accept an optional lesson_id and accumulate per-lesson seconds.
create or replace function public.record_learning_activity_atomic(
  p_user_id uuid,
  p_bootcamp_id uuid,
  p_delta integer,
  p_completed_lesson_id uuid,
  p_completed_module_id uuid,
  p_activity_date date default null,
  p_lesson_id uuid default null
) returns public.learning_activity_daily
language plpgsql
security definer
set search_path = public
as $$
declare
  result public.learning_activity_daily;
  today date := coalesce(p_activity_date, (now() at time zone 'utc')::date);
  lesson_key text := p_lesson_id::text;
begin
  if p_delta < 0 then
    p_delta := 0;
  end if;

  insert into public.learning_activity_daily (
    user_id, bootcamp_id, activity_date,
    watch_time, completed_lesson_ids, completed_module_ids, lesson_watch_times
  )
  values (
    p_user_id, p_bootcamp_id, today,
    p_delta,
    case when p_completed_lesson_id is not null then array[p_completed_lesson_id]::uuid[] else '{}'::uuid[] end,
    case when p_completed_module_id is not null then array[p_completed_module_id]::uuid[] else '{}'::uuid[] end,
    case
      when p_lesson_id is not null and p_delta > 0
      then jsonb_build_object(lesson_key, p_delta)
      else '{}'::jsonb
    end
  )
  on conflict (user_id, bootcamp_id, activity_date) do update set
    watch_time = public.learning_activity_daily.watch_time + p_delta,
    completed_lesson_ids = case
      when p_completed_lesson_id is null
           or p_completed_lesson_id = any(public.learning_activity_daily.completed_lesson_ids)
      then public.learning_activity_daily.completed_lesson_ids
      else public.learning_activity_daily.completed_lesson_ids || p_completed_lesson_id
    end,
    completed_module_ids = case
      when p_completed_module_id is null
           or p_completed_module_id = any(public.learning_activity_daily.completed_module_ids)
      then public.learning_activity_daily.completed_module_ids
      else public.learning_activity_daily.completed_module_ids || p_completed_module_id
    end,
    lesson_watch_times = case
      when p_lesson_id is null or p_delta = 0
      then public.learning_activity_daily.lesson_watch_times
      else jsonb_set(
        public.learning_activity_daily.lesson_watch_times,
        array[lesson_key],
        to_jsonb(
          coalesce((public.learning_activity_daily.lesson_watch_times ->> lesson_key)::integer, 0) + p_delta
        )
      )
    end,
    updated_at = now()
  returning * into result;

  return result;
end;
$$;

grant execute on function public.record_learning_activity_atomic(
  uuid, uuid, integer, uuid, uuid, date, uuid
) to authenticated, service_role;
