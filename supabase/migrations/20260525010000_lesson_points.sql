-- ============================================================
-- Migration: Add points column to lessons and update scoring logic
-- ============================================================

-- 1. Add points column to public.lessons table with default 10
ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS points integer NOT NULL DEFAULT 10 CHECK (points >= 0);

-- 2. Update calculate_enrollment_progress to use lesson.points for score calculation
CREATE OR REPLACE FUNCTION public.calculate_enrollment_progress(p_user_id uuid, p_bootcamp_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
AS $function$
DECLARE
  v_total_weight   NUMERIC;
  v_completed_weight NUMERIC;
  v_progress       INTEGER;
  v_total_score    NUMERIC := 0;
  
  -- Iterators
  r_lesson         RECORD;
  
  -- Practice variables
  v_practice_total_pts NUMERIC;
  v_practice_solved_pts NUMERIC;
  v_prob_pts           NUMERIC;
  v_idx                INT;
  
  -- Exam variables
  v_exam_total_pts   NUMERIC;
  v_exam_earned_pts  NUMERIC;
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
      l.points,
      l.practice_problems, 
      l.exam_questions, 
      up.is_completed, 
      up.solved_problems
    FROM lessons l
    JOIN modules m ON m.id = l.module_id
    JOIN courses c ON c.id = m.course_id
    LEFT JOIN user_progress up ON up.lesson_id = l.id AND up.user_id = p_user_id
    WHERE c.bootcamp_id = p_bootcamp_id
      AND c.is_published = TRUE
      AND m.is_published = TRUE
      AND l.is_published = TRUE
  LOOP
    IF r_lesson.type = 'video' THEN
      IF COALESCE(r_lesson.is_completed, FALSE) THEN
        v_total_score := v_total_score + r_lesson.points;
      END IF;
      
    ELSIF r_lesson.type = 'practice' THEN
      v_practice_total_pts := 0;
      v_practice_solved_pts := 0;
      
      IF r_lesson.practice_problems IS NOT NULL AND jsonb_array_length(r_lesson.practice_problems) > 0 THEN
        FOR v_idx IN 0..jsonb_array_length(r_lesson.practice_problems) - 1 LOOP
          v_prob_pts := COALESCE((r_lesson.practice_problems->v_idx->>'points')::integer, 5);
          v_practice_total_pts := v_practice_total_pts + v_prob_pts;
          
          -- Check if problem index is solved
          IF r_lesson.solved_problems IS NOT NULL AND r_lesson.solved_problems @> to_jsonb(v_idx) THEN
            v_practice_solved_pts := v_practice_solved_pts + v_prob_pts;
          END IF;
        END LOOP;
      END IF;
      
      IF v_practice_total_pts > 0 THEN
        v_total_score := v_total_score + ((v_practice_solved_pts / v_practice_total_pts) * r_lesson.points);
      ELSIF COALESCE(r_lesson.is_completed, FALSE) THEN
        v_total_score := v_total_score + r_lesson.points;
      END IF;
      
    ELSIF r_lesson.type = 'exam' THEN
      v_exam_total_pts := 0;
      v_exam_earned_pts := 0;
      
      -- Calculate total exam possible points
      IF r_lesson.exam_questions IS NOT NULL AND jsonb_array_length(r_lesson.exam_questions) > 0 THEN
        FOR v_idx IN 0..jsonb_array_length(r_lesson.exam_questions) - 1 LOOP
          v_q := r_lesson.exam_questions->v_idx;
          v_q_opts := v_q->'options';
          
          -- MCQ defaults to 5, CQ to 10
          IF v_q_opts IS NOT NULL AND jsonb_array_length(v_q_opts) > 0 THEN
            v_q_pts := COALESCE((v_q->>'points')::integer, 5);
          ELSE
            v_q_pts := COALESCE((v_q->>'points')::integer, 10);
          END IF;
          
          v_exam_total_pts := v_exam_total_pts + v_q_pts;
        END LOOP;
      END IF;
      
      -- Retrieve student's exam submission score
      SELECT COALESCE(score, 0) INTO v_exam_earned_pts
      FROM public.exam_submissions
      WHERE lesson_id = r_lesson.id AND user_id = p_user_id;
      
      IF v_exam_total_pts > 0 THEN
        v_total_score := v_total_score + ((v_exam_earned_pts / v_exam_total_pts) * r_lesson.points);
      END IF;
    END IF;
  END LOOP;

  IF v_total_weight = 0 THEN
    v_progress := 0;
  ELSE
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
  END IF;

  UPDATE enrollments
  SET progress_percent = v_progress,
      score            = ROUND(v_total_score),
      completed_at     = CASE WHEN v_progress >= 100 THEN NOW() ELSE NULL END,
      status           = CASE WHEN v_progress >= 100 THEN 'completed'::enrollment_status ELSE status END
  WHERE user_id    = p_user_id
    AND bootcamp_id = p_bootcamp_id;

  RETURN v_progress;
END;
$function$;
