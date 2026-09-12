-- =============================================================================
-- Migrate legacy html blocks containing inline-styled code to markdown blocks.
-- =============================================================================
--
-- Context:
--   The unified markdown renderer (app/_components/markdown/MarkdownRenderer.jsx)
--   no longer renders inline-styled <pre><code> for code blocks. Admins used to
--   paste AI-generated HTML with style="..." attributes via the
--   AI_PROMPTS in app/account/admin/bootcamps/_components/MultiBlockEditor.js.
--   Those now produce ugly, broken code blocks.
--
--   This migration scans every block-array content column and converts
--   `html` blocks into `markdown` blocks with fenced code — but ONLY when the
--   block consists of nothing but code markup (one or more AI-prompt code
--   templates / bare <pre> elements, with no other visible text). Blocks that
--   mix code with prose, callouts, headings, etc. are left untouched.
--
--   Contract mirrors app/_lib/services/block-migrations.js
--   (migrateHtmlBlockToMarkdown): lossless-or-skip.
--
-- Tables touched:
--   lessons.content        (text — JSON-array of blocks serialized to text)
--   blog_posts.content     (text — JSON-array of blocks serialized to text)
--   events.content         (text — JSON-array of blocks serialized to text)
--   resources.content      (jsonb)
--   roadmaps.content       (jsonb)
--
-- Safety:
--   - Lossless-or-skip: a block is only converted when no visible text exists
--     outside its code segments; otherwise the block passes through unchanged.
--   - Idempotent: rows whose content has no migratable html blocks are
--     detected by comparison and skipped.
--   - Atomic per-row: each UPDATE runs in its own statement.
--   - Non-JSON / non-array content shapes are left untouched.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Helper: decode common HTML entities.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION neupc_decode_html_entities(p_text text)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT replace(replace(replace(replace(replace(replace(replace(
    coalesce(p_text, ''),
    '&lt;', '<'),
    '&gt;', '>'),
    '&quot;', '"'),
    '&#39;', ''''),
    '&#x27;', ''''),
    '&nbsp;', ' '),
    '&amp;', '&');
$$;

-- -----------------------------------------------------------------------------
-- Helper: extract fenced code from ONE code segment (an AI-template div or a
-- bare <pre> element). Returns NULL when no code body is found.
--
-- Only strips known inline wrapper tags (hljs spans, formatting, <br>) so
-- literal code like `#include <vector>` survives.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION neupc_code_segment_to_fence(p_segment text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_lang  text := '';
  v_inner text;
  v_code  text;
  v_class text;
BEGIN
  IF p_segment IS NULL OR length(p_segment) = 0 THEN
    RETURN NULL;
  END IF;

  -- Language from the AI-template header span, if present.
  v_lang := lower(coalesce(
    (regexp_match(p_segment, '<span[^>]*>\s*([A-Za-z0-9_+\-#]*)\s*</span>', 'i'))[1],
    ''
  ));

  -- Fallback: language-XXX class on the <code> tag.
  IF v_lang = '' THEN
    v_class := coalesce(
      (regexp_match(p_segment, '<code[^>]+class\s*=\s*["'']([^"'']*)["'']', 'i'))[1],
      ''
    );
    v_lang := lower(coalesce(
      (regexp_match(v_class, 'language-([A-Za-z0-9_+\-#]*)', 'i'))[1],
      ''
    ));
  END IF;

  -- Code body: inner <code>…</code> if present, else the <pre> body.
  v_inner := coalesce(
    (regexp_match(p_segment, '<code[^>]*>([\s\S]*?)</code>', 'i'))[1],
    (regexp_match(p_segment, '<pre[^>]*>([\s\S]*?)</pre>', 'i'))[1]
  );
  IF v_inner IS NULL THEN
    RETURN NULL;
  END IF;

  -- <br> to newline, then strip ONLY known wrapper tags — a blanket tag-strip
  -- would eat literal code like `#include <vector>`.
  v_code := regexp_replace(v_inner, '<br\s*/?>', E'\n', 'gi');
  v_code := regexp_replace(v_code, '</?(span|em|strong|b|i|u|font|code)[^>]*>', '', 'gi');
  v_code := btrim(neupc_decode_html_entities(v_code), E' \r\n\t');

  IF length(v_code) = 0 THEN
    RETURN NULL;
  END IF;
  IF v_lang = '' THEN
    RETURN E'```\n' || v_code || E'\n```';
  ELSE
    RETURN E'```' || v_lang || E'\n' || v_code || E'\n```';
  END IF;
END;
$$;

-- -----------------------------------------------------------------------------
-- Helper: convert an html block's content to markdown, or NULL to keep as-is.
--
-- Lossless-or-skip: collects every AI-template div and bare <pre>, removes
-- them from the content, and only migrates when NOTHING visible remains.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION neupc_extract_markdown_from_html_block(p_html text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  c_tpl  constant text := '<div[^>]+data-has-copy\s*=\s*["'']true["''][\s\S]*?</pre>\s*</div>';
  c_pre  constant text := '<pre[^>]*>[\s\S]*?</pre>';
  v_remainder text;
  v_segment   text;
  v_fence     text;
  v_fences    text[] := '{}';
  v_leftover  text;
BEGIN
  IF p_html IS NULL OR length(p_html) = 0 THEN
    RETURN NULL;
  END IF;

  v_remainder := p_html;

  -- Pattern A: AI-prompt template wrappers (nested divs — anchor on </pre></div>).
  FOR v_segment IN
    SELECT m[1] FROM regexp_matches(p_html, '(' || c_tpl || ')', 'gi') AS m
  LOOP
    v_fence := neupc_code_segment_to_fence(v_segment);
    IF v_fence IS NOT NULL THEN
      v_fences := v_fences || v_fence;
    END IF;
  END LOOP;
  v_remainder := regexp_replace(v_remainder, c_tpl, '', 'gi');

  -- Pattern B: bare <pre> elements left after removing templates.
  FOR v_segment IN
    SELECT m[1] FROM regexp_matches(v_remainder, '(' || c_pre || ')', 'gi') AS m
  LOOP
    v_fence := neupc_code_segment_to_fence(v_segment);
    IF v_fence IS NOT NULL THEN
      v_fences := v_fences || v_fence;
    END IF;
  END LOOP;
  v_remainder := regexp_replace(v_remainder, c_pre, '', 'gi');

  IF coalesce(array_length(v_fences, 1), 0) = 0 THEN
    RETURN NULL;
  END IF;

  -- Lossless guard: skip when visible text remains outside code segments.
  v_leftover := btrim(
    neupc_decode_html_entities(regexp_replace(v_remainder, '<[^>]*>', '', 'g')),
    E' \r\n\t'
  );
  IF length(v_leftover) > 0 THEN
    RETURN NULL;
  END IF;

  RETURN array_to_string(v_fences, E'\n\n');
END;
$$;

-- -----------------------------------------------------------------------------
-- Helper: migrate an array of blocks, returning the new array.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION neupc_migrate_blocks_array(p_blocks jsonb)
RETURNS jsonb
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_block jsonb;
  v_blocks jsonb := '[]'::jsonb;
  v_md text;
BEGIN
  IF p_blocks IS NULL OR jsonb_typeof(p_blocks) <> 'array' THEN
    RETURN p_blocks;
  END IF;

  FOR v_block IN SELECT * FROM jsonb_array_elements(p_blocks)
  LOOP
    IF v_block->>'type' = 'html' THEN
      v_md := neupc_extract_markdown_from_html_block(v_block->>'content');
      IF v_md IS NOT NULL THEN
        v_blocks := v_blocks || jsonb_build_array(
          v_block || jsonb_build_object('type', 'markdown', 'content', v_md)
        );
      ELSE
        v_blocks := v_blocks || jsonb_build_array(v_block);
      END IF;
    ELSE
      v_blocks := v_blocks || jsonb_build_array(v_block);
    END IF;
  END LOOP;

  RETURN v_blocks;
END;
$$;

-- -----------------------------------------------------------------------------
-- TEXT-encoded tables: lessons.content, blog_posts.content, events.content
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  rec RECORD;
  v_text text;
  v_blocks jsonb;
  v_new_text text;
BEGIN
  FOR rec IN
    SELECT 'lessons'::text AS tbl, id, content FROM public.lessons
    UNION ALL
    SELECT 'blog_posts'::text AS tbl, id, content FROM public.blog_posts
    UNION ALL
    SELECT 'events'::text AS tbl, id, content FROM public.events
  LOOP
    v_text := rec.content;
    CONTINUE WHEN v_text IS NULL;

    BEGIN
      v_blocks := v_text::jsonb;
    EXCEPTION WHEN OTHERS THEN
      CONTINUE;
    END;

    CONTINUE WHEN jsonb_typeof(v_blocks) <> 'array';
    CONTINUE WHEN v_blocks::text !~ 'data-has-copy';

    v_blocks := neupc_migrate_blocks_array(v_blocks);
    v_new_text := v_blocks::text;

    IF v_new_text IS DISTINCT FROM v_text THEN
      EXECUTE format('UPDATE public.%I SET content = $1 WHERE id = $2', rec.tbl)
        USING v_new_text, rec.id;
    END IF;
  END LOOP;
END $$;

-- -----------------------------------------------------------------------------
-- JSONB-encoded tables: resources.content, roadmaps.content
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  rec RECORD;
  v_blocks jsonb;
  v_new_blocks jsonb;
BEGIN
  FOR rec IN
    SELECT 'resources'::text AS tbl, id, content FROM public.resources
    UNION ALL
    SELECT 'roadmaps'::text AS tbl, id, content FROM public.roadmaps
  LOOP
    v_blocks := rec.content;
    CONTINUE WHEN v_blocks IS NULL;
    CONTINUE WHEN jsonb_typeof(v_blocks) <> 'array';
    CONTINUE WHEN v_blocks::text !~ 'data-has-copy';

    v_new_blocks := neupc_migrate_blocks_array(v_blocks);
    IF v_new_blocks IS DISTINCT FROM v_blocks THEN
      EXECUTE format('UPDATE public.%I SET content = $1 WHERE id = $2', rec.tbl)
        USING v_new_blocks, rec.id;
    END IF;
  END LOOP;
END $$;

-- -----------------------------------------------------------------------------
-- Cleanup: drop helpers. They were one-shot utilities.
-- (Comment out the DROP statements if you want to keep them for ad-hoc
--  re-runs in the future.)
-- -----------------------------------------------------------------------------
-- DROP FUNCTION IF EXISTS neupc_extract_markdown_from_html_block(text);
-- DROP FUNCTION IF EXISTS neupc_code_segment_to_fence(text);
-- DROP FUNCTION IF EXISTS neupc_decode_html_entities(text);
-- DROP FUNCTION IF EXISTS neupc_migrate_blocks_array(jsonb);
