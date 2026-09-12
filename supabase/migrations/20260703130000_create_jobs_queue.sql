-- ============================================================================
-- Generic async job queue  (Phase 3 — async/worker tier)
-- ============================================================================
-- A Postgres-backed queue for slow/external work that must NOT run on the
-- request path: email/notifications, LLM calls, leaderboard recompute, Google
-- sync. Modeled on the proven shape of the existing `sync_jobs` table, but
-- generic (any job `type` + JSON `payload`) rather than problem-solving-specific.
--
-- `sync_jobs` stays as the specialized problem-solving sync queue; this is the
-- general one. Docs: docs/architecture/system-design/05-async-and-resilience.md
--
-- Idempotency: an optional `dedupe_key` with a partial unique index prevents
-- duplicate pending/running jobs for the same logical unit of work.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.jobs (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type           varchar(60)  NOT NULL,          -- e.g. 'email.send', 'llm.analyze'
  payload        jsonb        NOT NULL DEFAULT '{}'::jsonb,
  status         varchar(20)  NOT NULL DEFAULT 'pending',  -- pending|running|done|failed|dead
  priority       smallint     NOT NULL DEFAULT 0,          -- higher runs first
  dedupe_key     text,                                     -- optional idempotency key
  run_at         timestamptz  NOT NULL DEFAULT now(),      -- earliest eligible time (backoff)
  attempts       smallint     NOT NULL DEFAULT 0,
  max_attempts   smallint     NOT NULL DEFAULT 5,
  last_error     text,
  locked_at      timestamptz,                              -- claim time (visibility)
  started_at     timestamptz,
  completed_at   timestamptz,
  created_at     timestamptz  NOT NULL DEFAULT now(),
  updated_at     timestamptz  NOT NULL DEFAULT now()
);

-- Claim query index: eligible pending jobs, best priority + oldest first.
CREATE INDEX IF NOT EXISTS idx_jobs_claim
  ON public.jobs (status, run_at, priority DESC, created_at)
  WHERE status = 'pending';

-- Dead-letter / monitoring lookups.
CREATE INDEX IF NOT EXISTS idx_jobs_status ON public.jobs (status);

-- Idempotency: at most one active (pending/running) job per dedupe_key.
CREATE UNIQUE INDEX IF NOT EXISTS uq_jobs_dedupe_active
  ON public.jobs (dedupe_key)
  WHERE dedupe_key IS NOT NULL AND status IN ('pending', 'running');

-- ── Atomic claim function ────────────────────────────────────────────────────
-- Claims up to `batch_size` due jobs, marking them running in one atomic step
-- using FOR UPDATE SKIP LOCKED so concurrent workers never grab the same job.
--
-- SECURITY DEFINER: runs as the function owner (bypassing RLS/grants on the
-- caller's role) rather than as the caller. Required here because plain SQL
-- functions otherwise execute with the CALLER's privileges, and this project's
-- `service_role` is NOT automatically RLS/grant-exempt on tables created
-- outside Supabase's dashboard/migration bootstrap (see GRANTs below).
CREATE OR REPLACE FUNCTION public.claim_jobs(batch_size int)
RETURNS SETOF public.jobs
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.jobs j
  SET status = 'running',
      locked_at = now(),
      started_at = COALESCE(j.started_at, now()),
      attempts = j.attempts + 1,
      updated_at = now()
  WHERE j.id IN (
    SELECT id FROM public.jobs
    WHERE status = 'pending' AND run_at <= now()
    ORDER BY priority DESC, created_at
    FOR UPDATE SKIP LOCKED
    LIMIT batch_size
  )
  RETURNING j.*;
$$;

-- ── Access control ────────────────────────────────────────────────────────────
-- jobs is server-only: no anon/authenticated access at all, by design.
--
-- IMPORTANT (learned the hard way): RLS policies alone do NOT grant table
-- access — GRANT is a separate, required layer. Tables created via plain DDL
-- (as this one is) do NOT get the default anon/authenticated/service_role
-- grants that Supabase's dashboard/bootstrap applies to tables created through
-- it. Without the explicit GRANT below, `service_role` calls through
-- PostgREST (supabaseAdmin.from('jobs')...) fail with
-- `42501: permission denied for table jobs`, even though the JWT correctly
-- carries role=service_role and a permissive RLS policy exists.
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY jobs_service_role_all ON public.jobs
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.jobs TO service_role;
GRANT EXECUTE ON FUNCTION public.claim_jobs(int) TO service_role;
