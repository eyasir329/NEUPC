-- ============================================================
-- Migration: Add weight field to lessons table for weighted progress
-- ============================================================

-- 1. Add weight column to lessons (default 1 so existing data is unaffected)
ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS weight integer NOT NULL DEFAULT 1 CHECK (weight >= 0);

-- 2. Update calculate_enrollment_progress to use weighted sums.
--    Total weight = sum of weights of all published lessons in published courses/modules.
--    Completed weight = sum of weights of completed lessons (via user_progress).
CREATE OR REPLACE FUNCTION public.calculate_enrollment_progress(p_user_id uuid, p_bootcamp_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
AS $function$
DECLARE
  v_total_weight   NUMERIC;
  v_completed_weight NUMERIC;
  v_progress       INTEGER;
BEGIN
  -- Total weight: all published lessons inside published courses & modules
  SELECT COALESCE(SUM(l.weight), 0) INTO v_total_weight
  FROM lessons l
  JOIN modules m ON m.id = l.module_id
  JOIN courses c ON c.id = m.course_id
  WHERE c.bootcamp_id = p_bootcamp_id
    AND c.is_published = TRUE
    AND m.is_published = TRUE
    AND l.is_published = TRUE;

  IF v_total_weight = 0 THEN
    RETURN 0;
  END IF;

  -- Completed weight: weight of lessons the student has completed
  SELECT COALESCE(SUM(l.weight), 0) INTO v_completed_weight
  FROM user_progress up
  JOIN lessons l ON l.id = up.lesson_id
  JOIN modules m ON m.id = l.module_id
  JOIN courses c ON c.id = m.course_id
  WHERE up.user_id       = p_user_id
    AND up.bootcamp_id   = p_bootcamp_id
    AND up.is_completed  = TRUE
    AND c.is_published   = TRUE
    AND m.is_published   = TRUE
    AND l.is_published   = TRUE;

  v_progress := ROUND((v_completed_weight / v_total_weight) * 100);

  UPDATE enrollments
  SET progress_percent = v_progress,
      completed_at     = CASE WHEN v_progress >= 100 THEN NOW() ELSE NULL END,
      status           = CASE WHEN v_progress >= 100 THEN 'completed'::enrollment_status ELSE status END
  WHERE user_id    = p_user_id
    AND bootcamp_id = p_bootcamp_id;

  RETURN v_progress;
END;
$function$;
