-- Migration: bootcamp-scoped tasks and help desk
-- Safe to run on existing data: uses IF NOT EXISTS / IF NOT EXISTS everywhere.

-- 1. Scope weekly_tasks to a specific bootcamp (optional FK — NULL means global task)
ALTER TABLE public.weekly_tasks
  ADD COLUMN IF NOT EXISTS bootcamp_id uuid REFERENCES public.bootcamps(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS weekly_tasks_bootcamp_id_idx
  ON public.weekly_tasks (bootcamp_id);

-- 2. Help-desk / support requests per bootcamp
CREATE TABLE IF NOT EXISTS public.bootcamp_help_requests (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  bootcamp_id  uuid        NOT NULL REFERENCES public.bootcamps(id) ON DELETE CASCADE,
  user_id      uuid        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  subject      text        NOT NULL,
  body         text,
  status       text        NOT NULL DEFAULT 'open'
                           CHECK (status IN ('open', 'resolved', 'closed')),
  reply        text,
  replied_by   uuid        REFERENCES public.users(id) ON DELETE SET NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS bootcamp_help_requests_bootcamp_id_idx
  ON public.bootcamp_help_requests (bootcamp_id);

CREATE INDEX IF NOT EXISTS bootcamp_help_requests_user_id_idx
  ON public.bootcamp_help_requests (user_id);

-- RLS: mentors/admins can read all tickets for bootcamps they manage;
--      members can read only their own tickets.
ALTER TABLE public.bootcamp_help_requests ENABLE ROW LEVEL SECURITY;

-- Members: insert and read own tickets
DO $$ BEGIN
  CREATE POLICY "members_insert_own_tickets"
    ON public.bootcamp_help_requests
    FOR INSERT
    TO authenticated
    WITH CHECK (user_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "members_read_own_tickets"
    ON public.bootcamp_help_requests
    FOR SELECT
    TO authenticated
    USING (user_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Service role (used by supabaseAdmin) bypasses RLS — mentor/admin queries use supabaseAdmin.
