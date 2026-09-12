#!/usr/bin/env python3
"""
Pushes EVERY table's data from the combined SQL file (from
insforge-generate-sql.py) into the linked InsForge project, automatically,
one table after another in the order they appear in the file (which matches
the Supabase dump's order — parents before the tables that reference them).

Run this yourself, in your own terminal — it copies real user data to a
third-party service. Requires `npx @insforge/cli link` already run in this
repo.

Usage:
  python3 scripts/insforge-push-all.py <combined.sql> [--retry-failed N]

  --retry-failed N   after the first full pass, automatically retry any
                      table that ended up with a row-count mismatch, up to
                      N times total (useful for FK-order hiccups: a child
                      table attempted before its parent will fail on pass 1,
                      then succeed on a retry pass once the parent is
                      loaded). Default: 2.

Prints a running per-table result as it goes, then a final summary of every
table's status (OK / MISMATCH / UNKNOWN), so you can see at a glance which
tables (if any) still need attention without re-running the whole thing.

Safe to interrupt (Ctrl-C) and re-run: each table is checked against
InsForge's current row count before (re)loading, so already-complete tables
are skipped and only unfinished/mismatched ones are retried.
"""
import sys

from insforge_push_lib import list_tables_in_sql, push_table

if len(sys.argv) < 2:
    print(f"usage: {sys.argv[0]} <combined.sql> [--retry-failed N]")
    sys.exit(1)

SQL_PATH = sys.argv[1]
RETRY_PASSES = 2
if "--retry-failed" in sys.argv:
    idx = sys.argv.index("--retry-failed")
    RETRY_PASSES = int(sys.argv[idx + 1])


def run_pass(tables, results, pass_num):
    print(f"\n=== Pass {pass_num}: {len(tables)} table(s) ===")
    still_bad = []
    for table, expected in tables:
        try:
            ok, fail, expected_rows, final_count = push_table(SQL_PATH, table)
        except KeyboardInterrupt:
            print(f"\nInterrupted while pushing '{table}'. Progress so far is saved on "
                  f"InsForge (partial rows may exist for this one table) — re-run this "
                  f"script to resume; already-complete tables will be skipped.")
            print_summary(results, tables_seen_so_far=True)
            sys.exit(130)
        results[table] = (final_count, expected_rows)
        if final_count != expected_rows:
            still_bad.append((table, expected_rows))
    return still_bad


def print_summary(results, all_tables=None, tables_seen_so_far=False):
    print("\n=== Summary ===")
    ok_count = 0
    bad_count = 0
    unknown_count = 0
    rows = results.items() if tables_seen_so_far else (
        (t, results.get(t, (None, e))) for t, e in (all_tables or [])
    )
    for table, (final_count, expected_rows) in rows:
        if final_count is None:
            marker = "UNKNOWN"
            unknown_count += 1
        elif final_count == expected_rows:
            marker = "OK"
            ok_count += 1
        else:
            marker = "MISMATCH"
            bad_count += 1
        print(f"  [{marker}] {table}: {final_count}/{expected_rows} rows")
    print(f"\n{ok_count} OK, {bad_count} mismatched, {unknown_count} unknown "
          f"(couldn't verify — likely a persistent connection issue).")
    return bad_count, unknown_count


def main():
    all_tables = list_tables_in_sql(SQL_PATH)
    if not all_tables:
        print(f"FATAL: no '-- ===== TABLE:' sections found in {SQL_PATH}")
        sys.exit(1)

    print(f"Found {len(all_tables)} tables in {SQL_PATH}.")
    results = {}
    remaining = all_tables

    for pass_num in range(1, RETRY_PASSES + 2):  # first pass + N retries
        if not remaining:
            break
        remaining = run_pass(remaining, results, pass_num)
        if remaining:
            print(f"\n{len(remaining)} table(s) still mismatched after pass {pass_num}: "
                  f"{[t for t, _ in remaining]}")

    bad_count, unknown_count = print_summary(results, all_tables=all_tables)

    if bad_count or unknown_count:
        print("\nRe-run this script to retry mismatched/unknown tables (already-OK "
              "tables are skipped automatically), or push one individually with "
              "insforge-push-table.py to see its detailed per-row error output.")
        sys.exit(1)
    print("\nAll tables match Supabase row counts.")


if __name__ == "__main__":
    main()
