#!/usr/bin/env python3
"""
Splits the combined SQL file (from insforge-generate-sql.py) into one file
per table, and further splits any table whose file would still be too big
to paste into a web SQL editor in one go (InsForge's SQL editor times out on
very large pastes — this keeps each chunk under a safe size).

Run this yourself; it only rewrites local files, never contacts InsForge.

Usage:
  python3 scripts/insforge-split-sql.py <combined.sql> <output_dir> [max_kb]

  max_kb defaults to 200 (KB) per chunk file — lower this (e.g. 50 or 20) if
  the editor still times out on some pastes.

Output:
  <output_dir>/001_users.sql
  <output_dir>/002_roles.sql
  <output_dir>/003_faq_items.sql
  <output_dir>/003_faq_items_part2.sql   (only if a table needed splitting)
  ...
  <output_dir>/INDEX.txt                 (paste order + row counts, no data)

Paste each file's contents into the InsForge SQL editor in the numbered
order shown in INDEX.txt (parent tables are already ordered before the
tables that reference them, matching the order they appeared in the
Supabase dump).
"""
import os
import re
import sys

if len(sys.argv) not in (3, 4):
    print(f"usage: {sys.argv[0]} <combined.sql> <output_dir> [max_kb]")
    sys.exit(1)

SRC = sys.argv[1]
OUT_DIR = sys.argv[2]
MAX_BYTES = int(sys.argv[3]) * 1024 if len(sys.argv) == 4 else 200 * 1024


def main():
    with open(SRC, "r", encoding="utf-8") as f:
        text = f.read()

    # Split on the table marker lines, keeping the marker with the section
    # that follows it.
    parts = re.split(r"(?=^-- ===== TABLE: )", text, flags=re.MULTILINE)
    sections = [p for p in parts if p.strip()]

    os.makedirs(OUT_DIR, exist_ok=True)
    index_lines = []
    file_num = 0

    for section in sections:
        header_match = re.match(r"-- ===== TABLE: (\w+) \((\d+) rows", section)
        if not header_match:
            continue
        table = header_match.group(1)
        row_count = header_match.group(2)

        section_bytes = section.encode("utf-8")
        if len(section_bytes) <= MAX_BYTES:
            file_num += 1
            fname = f"{file_num:03d}_{table}.sql"
            with open(os.path.join(OUT_DIR, fname), "w", encoding="utf-8") as out:
                out.write(section)
            index_lines.append(f"{fname}  ({table}, {row_count} rows, {len(section_bytes)} bytes)")
        else:
            # Split this table's section into multiple part files, each
            # starting after the header comment (repeated in every part so
            # the editor sees valid SQL / a helpful comment in each paste).
            lines = section.split("\n")
            header_line = lines[0]
            body_lines = lines[1:]

            chunks = []
            current = []
            current_size = len(header_line.encode("utf-8"))
            for line in body_lines:
                line_size = len(line.encode("utf-8")) + 1
                if current_size + line_size > MAX_BYTES and current:
                    chunks.append(current)
                    current = []
                    current_size = len(header_line.encode("utf-8"))
                current.append(line)
                current_size += line_size
            if current:
                chunks.append(current)

            for part_idx, chunk_lines in enumerate(chunks, start=1):
                file_num += 1
                suffix = f"_part{part_idx}" if len(chunks) > 1 else ""
                fname = f"{file_num:03d}_{table}{suffix}.sql"
                content = header_line + f" -- part {part_idx}/{len(chunks)}\n" + "\n".join(chunk_lines)
                with open(os.path.join(OUT_DIR, fname), "w", encoding="utf-8") as out:
                    out.write(content)
                index_lines.append(
                    f"{fname}  ({table} part {part_idx}/{len(chunks)}, {row_count} total rows, "
                    f"{len(content.encode('utf-8'))} bytes)"
                )

    with open(os.path.join(OUT_DIR, "INDEX.txt"), "w", encoding="utf-8") as idx:
        idx.write("Paste these files into the InsForge SQL editor IN THIS ORDER:\n\n")
        idx.write("\n".join(index_lines))
        idx.write("\n")

    print(f"Wrote {file_num} chunk file(s) to {OUT_DIR}/")
    print(f"See {OUT_DIR}/INDEX.txt for the paste order.")


if __name__ == "__main__":
    main()
