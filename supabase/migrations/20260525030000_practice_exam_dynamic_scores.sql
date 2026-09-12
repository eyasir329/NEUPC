-- ============================================================
-- Migration: Dynamic best-performance scoring for practice & exams
-- ============================================================

-- 1. Redefine calculate_enrollment_progress with best-performance dynamic logic
CREATE OR REPLACE FUNCTION public.calculate_enrollment_progress(p_user_id uuid, p_bootcamp_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
AS $function$
DECLARE
  v_total_weight      NUMERIC;
  v_completed_weight  NUMERIC;
  v_progress          INTEGER;
  v_total_score       NUMERIC := 0;

  r_lesson            RECORD;

  -- Practice variables
  v_practice_total_pts  NUMERIC;
  v_practice_solved_pts NUMERIC;
  v_prob_pts            NUMERIC;
  v_idx                 INT;

  -- Exam variables
  v_exam_total_pts    NUMERIC;
  v_exam_earned_pts   NUMERIC;
  v_exam_best_pts     NUMERIC;
  v_exam_history      JSONB;
  v_exam_answers      JSONB;
  v_q                 JSONB;
  v_q_pts             NUMERIC;
  v_q_opts            JSONB;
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

  -- Calculate score for each published lesson in the curriculum
  FOR r_lesson IN
    SELECT
      l.id,
      l.type,
      l.weight,
      COALESCE(l.points, 10) AS points,
      l.practice_problems,
      l.exam_questions,
      COALESCE(up.is_completed, FALSE) AS is_completed,
      COALESCE(up.solved_problems, '[]'::jsonb) AS solved_problems
    FROM lessons l
    JOIN modules m ON m.id = l.module_id
    JOIN courses c ON c.id = m.course_id
    LEFT JOIN user_progress up ON up.lesson_id = l.id AND up.user_id = p_user_id
    WHERE c.bootcamp_id = p_bootcamp_id
      AND c.is_published = TRUE
      AND m.is_published = TRUE
      AND l.is_published = TRUE
  LOOP
    -- 'lesson' type = regular lesson (video/content)
    IF r_lesson.type = 'lesson' OR r_lesson.type = 'video' THEN
      IF r_lesson.is_completed THEN
        v_total_score := v_total_score + COALESCE(r_lesson.points, 0);
      END IF;

    ELSIF r_lesson.type = 'practice' THEN
      -- If manually or automatically marked complete, award full points
      IF r_lesson.is_completed THEN
        v_total_score := v_total_score + COALESCE(r_lesson.points, 0);
      ELSE
        -- If not complete, calculate dynamic score based on solved problems
        v_practice_total_pts  := 0;
        v_practice_solved_pts := 0;

        IF r_lesson.practice_problems IS NOT NULL
           AND jsonb_array_length(r_lesson.practice_problems) > 0 THEN
          FOR v_idx IN 0..jsonb_array_length(r_lesson.practice_problems) - 1 LOOP
            v_prob_pts := COALESCE(
              (r_lesson.practice_problems->v_idx->>'points')::integer,
              5
            );
            v_practice_total_pts := v_practice_total_pts + v_prob_pts;

            IF r_lesson.solved_problems @> to_jsonb(v_idx) THEN
              v_practice_solved_pts := v_practice_solved_pts + v_prob_pts;
            END IF;
          END LOOP;
        END IF;

        IF v_practice_total_pts > 0 THEN
          v_total_score := v_total_score
            + ((v_practice_solved_pts / v_practice_total_pts) * COALESCE(r_lesson.points, 0));
        END IF;
      END IF;

    ELSIF r_lesson.type = 'exam' THEN
      v_exam_total_pts  := 0;
      v_exam_earned_pts := 0;

      -- Calculate total possible exam points
      IF r_lesson.exam_questions IS NOT NULL
         AND jsonb_array_length(r_lesson.exam_questions) > 0 THEN
        FOR v_idx IN 0..jsonb_array_length(r_lesson.exam_questions) - 1 LOOP
          v_q      := r_lesson.exam_questions->v_idx;
          v_q_opts := v_q->'options';

          IF v_q_opts IS NOT NULL AND jsonb_array_length(v_q_opts) > 0 THEN
            v_q_pts := COALESCE((v_q->>'points')::integer, 5);
          ELSE
            v_q_pts := COALESCE((v_q->>'points')::integer, 10);
          END IF;

          v_exam_total_pts := v_exam_total_pts + v_q_pts;
        END LOOP;
      END IF;

      -- Retrieve student's exam submission details
      SELECT 
        COALESCE(score, 0),
        attempts_history,
        submitted_answers
      INTO 
        v_exam_earned_pts,
        v_exam_history,
        v_exam_answers
      FROM public.exam_submissions
      WHERE lesson_id = r_lesson.id AND user_id = p_user_id;

      -- Use the highest score across all attempts (best performance)
      v_exam_best_pts := COALESCE(v_exam_earned_pts, 0);

      -- Check standalone attempts_history column
      IF v_exam_history IS NOT NULL AND jsonb_array_length(v_exam_history) > 0 THEN
        FOR v_idx IN 0..jsonb_array_length(v_exam_history) - 1 LOOP
          v_exam_best_pts := GREATEST(v_exam_best_pts, COALESCE((v_exam_history->v_idx->>'score')::numeric, 0));
        END LOOP;
      END IF;

      -- Check nested attempts_history inside submitted_answers
      IF v_exam_answers IS NOT NULL AND v_exam_answers->'attempts_history' IS NOT NULL AND jsonb_array_length(v_exam_answers->'attempts_history') > 0 THEN
        FOR v_idx IN 0..jsonb_array_length(v_exam_answers->'attempts_history') - 1 LOOP
          v_exam_best_pts := GREATEST(v_exam_best_pts, COALESCE((v_exam_answers->'attempts_history'->v_idx->>'score')::numeric, 0));
        END LOOP;
      END IF;

      IF v_exam_total_pts > 0 THEN
        v_total_score := v_total_score
          + ((v_exam_best_pts / v_exam_total_pts) * COALESCE(r_lesson.points, 0));
      END IF;
    END IF;
  END LOOP;

  -- Compute progress percent based on weight
  IF v_total_weight = 0 THEN
    v_progress := 0;
  ELSE
    SELECT COALESCE(SUM(l.weight), 0) INTO v_completed_weight
    FROM user_progress up
    JOIN lessons l ON l.id = up.lesson_id
    JOIN modules m ON m.id = l.module_id
    JOIN courses c ON c.id = m.course_id
    WHERE up.user_id     = p_user_id
      AND up.bootcamp_id = p_bootcamp_id
      AND up.is_completed = TRUE
      AND c.is_published  = TRUE
      AND m.is_published  = TRUE
      AND l.is_published  = TRUE;

    v_progress := ROUND((COALESCE(v_completed_weight, 0) / v_total_weight) * 100);
  END IF;

  -- Safely persist enrollment status, progress, and best performance score
  UPDATE enrollments
  SET progress_percent = COALESCE(v_progress, 0),
      score            = COALESCE(ROUND(v_total_score), 0),
      completed_at     = CASE WHEN COALESCE(v_progress, 0) >= 100 THEN NOW() ELSE NULL END,
      status           = CASE WHEN COALESCE(v_progress, 0) >= 100
                              THEN 'completed'::enrollment_status
                              ELSE status END
  WHERE user_id    = p_user_id
    AND bootcamp_id = p_bootcamp_id;

  RETURN COALESCE(v_progress, 0);
END;
$function$;

-- 2. Add real-time sync trigger on exam_submissions table
DROP TRIGGER IF EXISTS tr_progress_exam ON public.exam_submissions;

CREATE TRIGGER tr_progress_exam
  AFTER INSERT OR UPDATE OR DELETE
  ON public.exam_submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_update_enrollment_progress();
