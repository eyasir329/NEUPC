-- ============================================================================
-- Replication outbox  (multi-database tier — Supabase → InsForge)
-- ============================================================================
-- Records every create/update/delete made through the app's `dbWrite()` router
-- so a background replayer (app/api/cron/replicate-outbox) can apply the same
-- change to the InsForge mirror. This gives us the *end state* of a dual-write
-- (both databases hold every change) WITHOUT the divergence/latency/split-brain
-- risk of writing to both inline: writes commit to Supabase (source of truth)
-- and the outbox drains to InsForge asynchronously, at-least-once + idempotent.
--
-- Design: docs/architecture/proposals/multi-database/ (one-way Supabase→InsForge,
-- "Option C: change-log table + replayer"). Modeled on the proven shape of
-- `public.jobs` (20260703130000_create_jobs_queue.sql), including its
-- SECURITY DEFINER atomic-claim pattern and the RLS-plus-GRANT requirement.
--
-- This table is Supabase-LOCAL infrastructure: it is NOT mirrored to InsForge.
-- The replayer skips it.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.replication_outbox (
  id             bigserial    PRIMARY KEY,
  table_name     text         NOT NULL,                    -- affected table
  op             text         NOT NULL CHECK (op IN ('insert','update','delete')),
  pk             jsonb        NOT NULL,                     -- {col: value} primary key of the row
  payload        jsonb,                                     -- full new row for insert/update; NULL for delete
  status         varchar(20)  NOT NULL DEFAULT 'pending',  -- pending|running|done|dead
  attempts       smallint     NOT NULL DEFAULT 0,
  max_attempts   smallint     NOT NULL DEFAULT 8,
  last_error     text,
  locked_at      timestamptz,                               -- claim time (visibility)
  processed_at   timestamptz,                               -- when applied to InsForge (done)
  created_at     timestamptz  NOT NULL DEFAULT now()
);

-- Claim/drain index: eligible pending rows, oldest first (preserve write order).
CREATE INDEX IF NOT EXISTS idx_replication_outbox_claim
  ON public.replication_outbox (status, id)
  WHERE status = 'pending';

-- Lag/monitoring + dead-letter lookups.
CREATE INDEX IF NOT EXISTS idx_replication_outbox_status
  ON public.replication_outbox (status);

-- ── Atomic claim function ────────────────────────────────────────────────────
-- Claims up to `batch_size` pending rows in insertion order (id ASC), marking
-- them running in one atomic step. FOR UPDATE SKIP LOCKED keeps concurrent
-- replayer invocations from grabbing the same row. Ordering by id preserves the
-- original write sequence so parent rows replicate before children (FK safety).
--
-- SECURITY DEFINER + explicit GRANTs below: same reasoning as claim_jobs — a
-- plain-DDL table does not inherit Supabase's default service_role grants, so
-- both an RLS policy AND a GRANT are required or PostgREST calls fail with
-- 42501 permission denied.
CREATE OR REPLACE FUNCTION public.claim_replication_outbox(batch_size int)
RETURNS SETOF public.replication_outbox
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.replication_outbox o
  SET status = 'running',
      locked_at = now(),
      attempts = o.attempts + 1
  WHERE o.id IN (
    SELECT id FROM public.replication_outbox
    WHERE status = 'pending'
    ORDER BY id
    FOR UPDATE SKIP LOCKED
    LIMIT batch_size
  )
  RETURNING o.*;
$$;

-- ── Access control ────────────────────────────────────────────────────────────
-- Server-only: no anon/authenticated access. RLS policy AND GRANT both required
-- (see 20260703130000_create_jobs_queue.sql for the full explanation).
ALTER TABLE public.replication_outbox ENABLE ROW LEVEL SECURITY;

CREATE POLICY replication_outbox_service_role_all ON public.replication_outbox
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.replication_outbox TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.replication_outbox_id_seq TO service_role;
GRANT EXECUTE ON FUNCTION public.claim_replication_outbox(int) TO service_role;
