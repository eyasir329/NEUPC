#!/usr/bin/env python3
"""
Converts a Supabase COPY-format data dump into one combined, InsForge-ready
SQL file of per-table INSERT statements — purely local, makes no network
calls, never touches InsForge or Supabase.

Run this yourself, in your own terminal, since the output file contains real
user data (emails, names, OAuth connection rows).

Usage:
  python3 scripts/insforge-generate-sql.py <dump.sql> <output.sql>

Example:
  python3 scripts/insforge-generate-sql.py \\
    /tmp/supabase_data_copy.sql \\
    scratch/insforge-data/all_tables.sql

The output file has one clearly-delimited section per table:

  -- ===== TABLE: faq_items (5 rows) =====
  INSERT INTO "public"."faq_items" (...) VALUES (...), (...);

so you can review it, hand-edit any section, or split it yourself before
pushing anything. Use insforge-push-table.py to push one table's section at
a time once you're ready.
"""
import re
import sys

if len(sys.argv) != 3:
    print(f"usage: {sys.argv[0]} <path-to-copy-format-dump.sql> <output.sql>")
    sys.exit(1)

DUMP_PATH = sys.argv[1]
OUTPUT_PATH = sys.argv[2]


def parse_copy_blocks(path):
    """Yields (table, columns, rows) for each COPY ... FROM stdin; block."""
    with open(path, "r", encoding="utf-8") as f:
        text = f.read()

    # The body group allows a completely empty body (zero data rows) by
    # matching either "" immediately followed by "\.\n", or ".*?\n\.\n" for a
    # non-empty body. Without the empty-body alternative, an empty COPY block
    # (a table with 0 rows) causes the non-greedy .*? to skip its own
    # terminator and swallow everything up to the NEXT table's terminator
    # instead — silently merging two tables' data into one bogus "row set".
    pattern = re.compile(
        r'COPY (?:"?public"?\.)?"?([a-zA-Z_0-9]+)"?\s*\(([^)]*)\)\s*FROM stdin;\n'
        r"(?:\\\.\n|(.*?)\n\\\.\n)",
        re.DOTALL,
    )
    for m in pattern.finditer(text):
        table = m.group(1)
        columns = [c.strip().strip('"') for c in m.group(2).split(",")]
        body = m.group(3) or ""
        rows = split_copy_body(body)
        yield table, columns, rows


def split_copy_body(body):
    """Splits a COPY body into rows of tab-separated fields.

    pg COPY text format escapes a real tab/newline inside a value as the
    two-character sequence "\\t"/"\\n" — a literal, unescaped tab or newline
    byte is ALWAYS a field/row separator, never data. Scanning for raw
    tab/newline bytes while skipping over backslash-escaped pairs (so the
    second char of an escape sequence is never misread as a separator) gives
    exact field boundaries — unlike a naive body.split("\\n") followed by
    line.split("\\t"), which breaks if a text value ever contains a raw
    (unescaped) embedded newline.
    """
    rows = []
    row = []
    field = []
    i = 0
    n = len(body)
    while i < n:
        c = body[i]
        if c == "\\" and i + 1 < n:
            field.append(c)
            field.append(body[i + 1])
            i += 2
            continue
        if c == "\t":
            row.append("".join(field))
            field = []
            i += 1
            continue
        if c == "\n":
            row.append("".join(field))
            field = []
            if row != [""]:
                rows.append(row)
            row = []
            i += 1
            continue
        field.append(c)
        i += 1
    if field or row:
        row.append("".join(field))
        if row != [""]:
            rows.append(row)
    return rows


_COPY_ESCAPES = {"\\": "\\", "t": "\t", "n": "\n", "r": "\r", "b": "\b", "f": "\f", "v": "\v"}


def unescape_copy_value(val):
    """Single-pass unescape of pg COPY text-format backslash sequences.
    Sequential str.replace() calls double-process (e.g. a literal two-char
    "\\n" in the data gets turned into a real newline by one replace, then
    that newline survives untouched — but the reverse order, or overlapping
    patterns, can corrupt values with literal backslashes). Scanning once,
    left to right, avoids that."""
    out = []
    i = 0
    n = len(val)
    while i < n:
        c = val[i]
        if c == "\\" and i + 1 < n:
            nxt = val[i + 1]
            if nxt in _COPY_ESCAPES:
                out.append(_COPY_ESCAPES[nxt])
                i += 2
                continue
        out.append(c)
        i += 1
    return "".join(out)


def sql_quote_value(val):
    if val == r"\N":
        return "NULL"
    val = unescape_copy_value(val)
    val = val.replace("'", "''")
    return f"'{val}'"


def build_insert_statements(table, columns, rows, batch_size=200):
    """Yields one INSERT statement per batch of `batch_size` rows."""
    col_list = ", ".join(f'"{c}"' for c in columns)
    for i in range(0, len(rows), batch_size):
        batch = rows[i:i + batch_size]
        value_tuples = []
        for row in batch:
            if len(row) != len(columns):
                # Surfaced as a SQL comment in the output so it's visible on
                # review instead of silently vanishing or corrupting the batch.
                yield (f"-- SKIPPED malformed row in {table}: "
                       f"expected {len(columns)} fields, got {len(row)}")
                continue
            vals = ", ".join(sql_quote_value(v) for v in row)
            value_tuples.append(f"({vals})")
        if not value_tuples:
            continue
        values_sql = ",\n".join(value_tuples)
        yield f'INSERT INTO "public"."{table}" ({col_list}) VALUES\n{values_sql};'


def main():
    print(f"Parsing COPY blocks from {DUMP_PATH}...")
    tables = list(parse_copy_blocks(DUMP_PATH))
    print(f"  {len(tables)} COPY blocks parsed.")

    with open(DUMP_PATH, "r", encoding="utf-8") as f:
        raw_copy_count = f.read().count("FROM stdin;")
    if raw_copy_count != len(tables):
        parsed_names = {t for t, _, _ in tables}
        print(f"  NOTE: file has {raw_copy_count} 'FROM stdin;' markers but only "
              f"{len(tables)} were parsed as complete COPY blocks. This usually means "
              f"{raw_copy_count - len(tables)} table(s) had 0 rows and were omitted by "
              f"pg_dump's --use-copy output, not a parsing failure — but worth a spot "
              f"check if a table you expect data in is missing from the output file.")

    total_rows = 0
    malformed_rows = 0
    with open(OUTPUT_PATH, "w", encoding="utf-8") as out:
        for table, columns, rows in tables:
            malformed = sum(1 for r in rows if len(r) != len(columns))
            malformed_rows += malformed
            total_rows += len(rows) - malformed
            out.write(f"-- ===== TABLE: {table} ({len(rows)} rows, {len(columns)} columns) =====\n")
            for stmt in build_insert_statements(table, columns, rows):
                out.write(stmt + "\n\n")

    print(f"\nWrote {OUTPUT_PATH}")
    print(f"  {len(tables)} tables, {total_rows} rows converted to INSERT statements")
    if malformed_rows:
        print(f"  WARNING: {malformed_rows} rows were malformed (wrong field count) and "
              f"were skipped — search the output file for 'SKIPPED malformed row' to "
              f"find exactly which tables/counts are affected.")
    print("\nNext: review the file, then push one table at a time with:")
    print(f"  python3 scripts/insforge-push-table.py {OUTPUT_PATH} <table_name>")


if __name__ == "__main__":
    main()
