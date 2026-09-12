"""Shared logic for pushing per-table SQL sections to InsForge. Imported by
both insforge-push-table.py (single table) and insforge-push-all.py
(automatic loop over every table)."""
import json
import re
import subprocess
import time

MAX_ARG_BYTES = 20_000
QUERY_TIMEOUT_SECONDS = 60  # a hung `npx @insforge/cli` call must not freeze the whole run
NETWORK_RETRY_ATTEMPTS = 3
NETWORK_RETRY_BACKOFF_SECONDS = 2


def run_insforge_query(sql):
    try:
        result = subprocess.run(
            ["npx", "@insforge/cli", "--json", "db", "query", sql],
            capture_output=True, text=True,
            timeout=QUERY_TIMEOUT_SECONDS,
        )
        return result.returncode, result.stdout, result.stderr
    except subprocess.TimeoutExpired:
        return 1, "", f"TimeoutExpired: query exceeded {QUERY_TIMEOUT_SECONDS}s (CLI likely hung)"
    except OSError as e:
        return 1, "", f"OSError: {e}"


_TRANSIENT_MARKERS = ("504", "OSS request failed", "TimeoutExpired", "ECONNRESET", "ETIMEDOUT")


def is_transient_error(err):
    return any(marker in err for marker in _TRANSIENT_MARKERS)


def run_insforge_query_with_retry(sql):
    """Retries a query a few times on transient network/timeout errors only —
    never retries a real SQL/constraint/security rejection, since that would
    just waste time reproducing the same deterministic failure."""
    rc, out, err = run_insforge_query(sql)
    attempt = 1
    while rc != 0 and is_transient_error(err) and attempt < NETWORK_RETRY_ATTEMPTS:
        time.sleep(NETWORK_RETRY_BACKOFF_SECONDS * attempt)
        rc, out, err = run_insforge_query(sql)
        attempt += 1
    return rc, out, err


def run_insforge_query_rows(sql):
    rc, out, err = run_insforge_query_with_retry(sql)
    if rc != 0:
        return rc, [], err
    try:
        parsed = json.loads(out)
    except json.JSONDecodeError:
        return rc, [], f"could not parse JSON output: {out[:200]}"
    rows = parsed.get("rows", parsed if isinstance(parsed, list) else [])
    return rc, rows, err


def get_row_count(table):
    rc, rows, err = run_insforge_query_rows(f'SELECT count(*) AS n FROM "public"."{table}";')
    if rc != 0 or not rows:
        return None, err
    return int(rows[0]["n"]), None


def list_tables_in_sql(path):
    """Returns [(table, expected_rows), ...] in file order."""
    with open(path, "r", encoding="utf-8") as f:
        text = f.read()
    return [(m.group(1), int(m.group(2))) for m in
            re.finditer(r"^-- ===== TABLE: (\w+) \((\d+) rows", text, re.MULTILINE)]


def extract_table_section(path, table):
    """Pulls out the block starting at '-- ===== TABLE: <table> (' up to
    (but not including) the next '-- ===== TABLE:' marker or EOF."""
    with open(path, "r", encoding="utf-8") as f:
        text = f.read()

    marker_re = re.compile(rf"-- ===== TABLE: {re.escape(table)} \((\d+) rows.*=====\n", re.MULTILINE)
    m = marker_re.search(text)
    if not m:
        return None, 0

    start = m.end()
    expected_rows = int(m.group(1))
    next_marker = re.search(r"^-- ===== TABLE: ", text[start:], re.MULTILINE)
    end = start + next_marker.start() if next_marker else len(text)
    section = text[start:end]

    section = section.strip()
    if not section:
        return [], expected_rows
    # A table's section holds one INSERT per `build_insert_statements` batch
    # (200 rows each in insforge-generate-sql.py). Splitting on blank lines is
    # unsafe here: a text/jsonb column's own value can contain a literal
    # blank line, which would slice a statement mid-string. Every real
    # statement boundary, though, is immediately followed by "INSERT INTO" at
    # the start of a line, so split on that instead.
    parts = re.split(r"(?=^INSERT INTO )", section, flags=re.MULTILINE)
    statements = [p.strip() for p in parts if p.strip()]
    return statements, expected_rows


def count_value_tuples(stmt):
    values_part = stmt.split("VALUES", 1)[-1]
    return values_part.count("(")


def split_top_level_tuples(blob):
    """Splits '(a,b),(c,d)' into ['(a,b)', '(c,d)'], respecting quoted
    strings so a comma or paren inside a value doesn't break the split."""
    tuples = []
    depth = 0
    in_string = False
    start = 0
    i = 0
    n = len(blob)
    while i < n:
        c = blob[i]
        if in_string:
            if c == "'" and (i + 1 >= n or blob[i + 1] != "'"):
                in_string = False
            elif c == "'" and i + 1 < n and blob[i + 1] == "'":
                i += 1
        elif c == "'":
            in_string = True
        elif c == "(":
            depth += 1
        elif c == ")":
            depth -= 1
            if depth == 0:
                tuples.append(blob[start:i + 1])
                start = i + 1
                while start < n and blob[start] in ",\n ":
                    start += 1
                i = start
                continue
        i += 1
    return tuples


def run_one(stmt):
    if len(stmt.encode("utf-8")) > MAX_ARG_BYTES:
        return bisect_and_run(stmt)
    rc, out, err = run_insforge_query(stmt)
    if rc == 0:
        return count_value_tuples(stmt), 0
    return bisect_and_run(stmt, prior_error=err, already_ran=True)


def bisect_and_run(stmt, prior_error=None, already_ran=False):
    """Splits a multi-row INSERT's VALUES tuples in half and retries each
    half, recursing down to single-row INSERTs to isolate failures.

    `already_ran=True` means `stmt` was already attempted and failed, so at
    1 tuple we must not re-run it (that just reproduces the same failure).
    A fresh (never-executed) 1-tuple statement — reached via the size-based
    split path — must actually be run rather than assumed to fail.
    """
    prefix, values_blob = stmt.split("VALUES\n", 1)
    values_blob = values_blob.rstrip().rstrip(";")
    tuples = split_top_level_tuples(values_blob)

    if len(tuples) <= 1:
        if already_ran:
            if prior_error and prior_error.strip():
                print(f"    FAILED row: {prior_error.strip().splitlines()[-1]}")
            return 0, len(tuples)
        rc, out, err = run_insforge_query(stmt)
        if rc == 0:
            return len(tuples), 0
        if err.strip():
            print(f"    FAILED row: {err.strip().splitlines()[-1]}")
        return 0, len(tuples)

    mid = len(tuples) // 2
    left_sql = prefix + "VALUES\n" + ",\n".join(tuples[:mid]) + ";"
    right_sql = prefix + "VALUES\n" + ",\n".join(tuples[mid:]) + ";"

    ok1, fail1 = run_one(left_sql)
    ok2, fail2 = run_one(right_sql)
    return ok1 + ok2, fail1 + fail2


def run_statement_with_retry(stmt):
    if stmt.startswith("--"):
        return 0, 0

    if len(stmt.encode("utf-8")) > MAX_ARG_BYTES:
        return bisect_and_run(stmt)

    rc, out, err = run_insforge_query(stmt)
    if rc == 0:
        return count_value_tuples(stmt), 0
    return bisect_and_run(stmt, prior_error=err, already_ran=True)


def push_table(sql_path, table, verbose=True):
    """Pushes one table's section. Returns (ok, fail, expected, final_count).

    final_count is None only when we couldn't even determine InsForge's
    state (e.g. persistent network failure) — callers should treat that as
    "unknown, try again later", distinct from a real 0-vs-expected mismatch.
    """
    statements, expected_rows = extract_table_section(sql_path, table)
    if statements is None:
        if verbose:
            print(f"  SKIP '{table}': not found in {sql_path}")
        return 0, 0, 0, None

    if expected_rows == 0:
        if verbose:
            print(f"  '{table}': 0 rows in Supabase dump — nothing to load")
        return 0, 0, 0, 0

    existing, err = get_row_count(table)
    if err:
        if verbose:
            print(f"  '{table}': could not read InsForge row count after retries: {err}")
        return 0, 0, expected_rows, None

    if existing >= expected_rows:
        if verbose:
            print(f"  '{table}': already has {existing}/{expected_rows} rows — skipping")
        return existing, 0, expected_rows, existing

    if existing:
        if verbose:
            print(f"  '{table}': has {existing}/{expected_rows} — truncating before reload")
        rc, out, err = run_insforge_query_with_retry(f'TRUNCATE TABLE "public"."{table}" CASCADE;')
        if rc != 0:
            if verbose:
                print(f"  '{table}': truncate failed after retries: {err}")
            return 0, 0, expected_rows, existing

    if not statements:
        if verbose:
            print(f"  '{table}': no valid INSERT statements were generated "
                  f"(all {expected_rows} row(s) were likely malformed at generation time)")
        return 0, 0, expected_rows, 0

    total_ok = 0
    total_fail = 0
    for stmt in statements:
        ok, fail = run_statement_with_retry(stmt)
        total_ok += ok
        total_fail += fail

    final_count, err = get_row_count(table)
    if final_count is None:
        if verbose:
            print(f"  '{table}': loaded {total_ok}/{total_fail} but could not verify "
                  f"final count afterward: {err}")
        return total_ok, total_fail, expected_rows, None

    if verbose:
        print(f"  '{table}': {total_ok} loaded, {total_fail} failed "
              f"(now {final_count}/{expected_rows} on InsForge)")
    return total_ok, total_fail, expected_rows, final_count
