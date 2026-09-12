-- Achievements gain a rich "Experience" content-block field, matching the
-- block editor already used by blogs / roadmaps / bootcamp lessons.
-- Blocks are stored as a JSON array: [{ id, type, ... }].
alter table "public"."achievements"
  add column if not exists "experience_blocks" jsonb;

-- Backfill: every existing plain-text description becomes a single richText
-- block, so nothing written before this change is lost on the public page.
-- gen_random_uuid() matches the crypto.randomUUID() ids the editor emits.
update "public"."achievements"
set "experience_blocks" = jsonb_build_array(
      jsonb_build_object(
        'id', gen_random_uuid()::text,
        'type', 'richText',
        'content', description
      )
    )
where "experience_blocks" is null
  and description is not null
  and btrim(description) <> '';

comment on column "public"."achievements"."experience_blocks" is
  'Rich content blocks for the achievement experience writeup. JSON array of { id, type, ... } as produced by MultiBlockEditor. Supersedes the legacy plain-text description column.';
