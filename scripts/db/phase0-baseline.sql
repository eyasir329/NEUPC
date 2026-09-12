-- ============================================================================
-- Phase 0 — Data-tier baseline capture
-- ============================================================================
-- Run this in the Supabase SQL editor (or psql against the project) to capture
-- the performance baseline the system-design redesign is measured against.
--
-- Docs: docs/architecture/system-design/08-roadmap.md (Phase 0)
--       docs/architecture/system-design/03-data-tier.md (indexing, P2)
--
-- Save the output of each section somewhere durable (paste into a PR / doc) so
-- Phase 1 index work can be compared against it.
-- ============================================================================


-- ── 1. Enable pg_stat_statements (one-time) ────────────────────────────────
-- Supabase ships the extension; this makes sure it's on. Safe to re-run.
create extension if not exists pg_stat_statements;

-- Give it time to accumulate real traffic before trusting section 3 — ideally
-- run the app normally for a day, THEN capture. To reset the counters and start
-- a clean window, uncomment:
-- select pg_stat_statements_reset();


-- ── 2. Table sizes & row estimates (where is the data?) ─────────────────────
select
  relname                                    as table,
  n_live_tup                                 as est_rows,
  pg_size_pretty(pg_total_relation_size(relid)) as total_size,
  pg_size_pretty(pg_relation_size(relid))       as table_size,
  pg_size_pretty(pg_indexes_size(relid))        as indexes_size
from pg_stat_user_tables
order by pg_total_relation_size(relid) desc
limit 30;


-- ── 3. Top queries by total time (the real hotspots) ────────────────────────
-- This is the list that drives Phase 1 indexing. Look for high total_exec_time
-- and high mean_exec_time with a Seq Scan (check with EXPLAIN in section 6).
select
  round(total_exec_time::numeric, 1)  as total_ms,
  calls,
  round(mean_exec_time::numeric, 2)   as mean_ms,
  round((100 * total_exec_time / nullif(sum(total_exec_time) over (), 0))::numeric, 1) as pct_total,
  left(query, 160)                    as query
from pg_stat_statements
order by total_exec_time desc
limit 25;


-- ── 4. Cache hit ratio (should be > 0.99; lower ⇒ under-indexed / undersized) ─
select
  sum(heap_blks_hit)  as heap_hit,
  sum(heap_blks_read) as heap_read,
  round(
    sum(heap_blks_hit)::numeric
      / nullif(sum(heap_blks_hit) + sum(heap_blks_read), 0), 4
  ) as heap_hit_ratio
from pg_statio_user_tables;


-- ── 5. Unindexed foreign keys (Phase-1 index candidates) ────────────────────
-- FK columns with NO supporting index → slow JOINs and slow cascading deletes.
-- This is usually where the biggest, cheapest wins are.
select
  c.conrelid::regclass::text as child_table,
  a.attname                  as fk_column,
  c.confrelid::regclass::text as parent_table
from pg_constraint c
join lateral unnest(c.conkey) with ordinality as k(attnum, ord) on true
join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k.attnum
where c.contype = 'f'
  and not exists (
    select 1 from pg_index i
    where i.indrelid = c.conrelid
      and a.attnum = any (i.indkey)
      and i.indpred is null           -- ignore partial indexes
  )
order by child_table, fk_column;


-- ── 6. Unused indexes (bloat you can later drop; informational) ─────────────
select
  relname as table,
  indexrelname as index,
  idx_scan as scans,
  pg_size_pretty(pg_relation_size(indexrelid)) as size
from pg_stat_user_indexes
where idx_scan = 0
order by pg_relation_size(indexrelid) desc
limit 20;


-- ── 7. Current connections (context for R6 / pooling) ───────────────────────
select
  count(*)                                  as total,
  count(*) filter (where state = 'active')  as active,
  count(*) filter (where state = 'idle')    as idle
from pg_stat_activity;


-- ── 8. How to profile a specific slow query from section 3 ──────────────────
-- Copy a hot query and wrap it to see whether it uses an index or Seq Scans:
--   explain (analyze, buffers) <paste the query here>;
-- A "Seq Scan" on a large table in the plan = an index opportunity for Phase 1.
