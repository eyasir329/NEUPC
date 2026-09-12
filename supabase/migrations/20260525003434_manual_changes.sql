alter table "public"."bootcamps" drop constraint "bootcamps_enrollment_type_check";

alter table "public"."batch_history" drop constraint "batch_history_source_bootcamp_id_fkey";

drop view if exists "public"."bootcamp_curriculum";

alter table "public"."batch_history" alter column "archived_at" drop not null;

alter table "public"."batch_history" alter column "enrollment_active" drop not null;

alter table "public"."batch_history" alter column "enrollment_cancelled" drop not null;

alter table "public"."batch_history" alter column "enrollment_completed" drop not null;

alter table "public"."batch_history" alter column "enrollment_total" drop not null;

alter table "public"."batch_history" alter column "graduated_count" drop not null;

alter table "public"."batch_history" alter column "source_bootcamp_id" drop not null;

alter table "public"."batch_history" alter column "total_lessons" drop not null;

alter table "public"."bootcamp_mentors" alter column "bootcamp_id" drop not null;

alter table "public"."bootcamp_mentors" alter column "user_id" drop not null;

alter table "public"."member_statistics" add column "created_at" timestamp with time zone default now();

alter table "public"."member_statistics" add column "user_id" uuid;

alter table "public"."mentorship_sessions" add column "attendance_data" jsonb;

alter table "public"."mentorship_sessions" add column "attendees" jsonb;

alter table "public"."mentorship_sessions" add column "drive_channel_expiry" timestamp with time zone;

alter table "public"."mentorship_sessions" add column "drive_channel_id" text;

alter table "public"."mentorship_sessions" add column "drive_resource_id" text;

alter table "public"."mentorship_sessions" add column "drive_watch_folder_id" text;

alter table "public"."mentorship_sessions" add column "meet_space_id" text;

alter table "public"."task_submissions" add column "attachments" jsonb;

alter table "public"."weekly_tasks" alter column "points" set data type integer using "points"::integer;

alter table "public"."member_statistics" add constraint "member_statistics_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE not valid;

alter table "public"."member_statistics" validate constraint "member_statistics_user_id_fkey";

alter table "public"."batch_history" add constraint "batch_history_source_bootcamp_id_fkey" FOREIGN KEY (source_bootcamp_id) REFERENCES public.bootcamps(id) ON DELETE SET NULL not valid;

alter table "public"."batch_history" validate constraint "batch_history_source_bootcamp_id_fkey";

create or replace view "public"."bootcamp_curriculum" as  SELECT b.id AS bootcamp_id,
    b.title AS bootcamp_title,
    b.slug AS bootcamp_slug,
    b.status AS bootcamp_status,
    c.id AS course_id,
    c.title AS course_title,
    c.order_index AS course_order,
    c.total_lessons AS course_lessons,
    c.total_duration AS course_duration,
    m.id AS module_id,
    m.title AS module_title,
    m.order_index AS module_order,
    m.total_lessons AS module_lessons,
    m.total_duration AS module_duration,
    l.id AS lesson_id,
    l.title AS lesson_title,
    l.order_index AS lesson_order,
    l.duration AS lesson_duration,
    l.video_source,
    l.is_free_preview
   FROM (((public.bootcamps b
     LEFT JOIN public.courses c ON ((c.bootcamp_id = b.id)))
     LEFT JOIN public.modules m ON ((m.course_id = c.id)))
     LEFT JOIN public.lessons l ON ((l.module_id = m.id)))
  ORDER BY b.created_at DESC, c.order_index, m.order_index, l.order_index;



