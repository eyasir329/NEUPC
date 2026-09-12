-- Atomic increment RPCs for watch-time tracking.
-- Concurrent ticks + completion clicks were losing updates because client
-- read-modify-write upserts can interleave. These RPCs do the math inside
-- Postgres so increments are race-free.

-- ─── user_progress: atomic watch-time delta ──────────────────────────────────
create or replace function public.increment_user_progress_watch_time(
  p_user_id uuid,
  p_lesson_id uuid,
  p_bootcamp_id uuid,
  p_delta integer,
  p_last_position integer
) returns public.user_progress
language plpgsql
security definer
set search_path = public
as $$
declare
  result public.user_progress;
begin
  if p_delta < 0 then
    p_delta := 0;
  end if;

  insert into public.user_progress (
    user_id, lesson_id, bootcamp_id,
    watch_time, last_position, is_completed
  )
  values (
    p_user_id, p_lesson_id, p_bootcamp_id,
    p_delta, coalesce(p_last_position, 0), false
  )
  on conflict (user_id, lesson_id) do update set
    watch_time = public.user_progress.watch_time + p_delta,
    last_position = coalesce(p_last_position, public.user_progress.last_position),
    updated_at = now()
  returning * into result;

  return result;
end;
$$;

-- ─── learning_activity_daily: atomic upsert ──────────────────────────────────
create or replace function public.record_learning_activity_atomic(
  p_user_id uuid,
  p_bootcamp_id uuid,
  p_delta integer,
  p_completed_lesson_id uuid,
  p_completed_module_id uuid,
  p_activity_date date default null
) returns public.learning_activity_daily
language plpgsql
security definer
set search_path = public
as $$
declare
  result public.learning_activity_daily;
  today date := coalesce(p_activity_date, (now() at time zone 'utc')::date);
begin
  if p_delta < 0 then
    p_delta := 0;
  end if;

  insert into public.learning_activity_daily (
    user_id, bootcamp_id, activity_date,
    watch_time, completed_lesson_ids, completed_module_ids
  )
  values (
    p_user_id, p_bootcamp_id, today,
    p_delta,
    case when p_completed_lesson_id is not null then array[p_completed_lesson_id]::uuid[] else '{}'::uuid[] end,
    case when p_completed_module_id is not null then array[p_completed_module_id]::uuid[] else '{}'::uuid[] end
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
    updated_at = now()
  returning * into result;

  return result;
end;
$$;

grant execute on function public.increment_user_progress_watch_time(
  uuid, uuid, uuid, integer, integer
) to authenticated, service_role;

grant execute on function public.record_learning_activity_atomic(
  uuid, uuid, integer, uuid, uuid, date
) to authenticated, service_role;
