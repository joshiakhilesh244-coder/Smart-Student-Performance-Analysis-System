-- ============================================================================
-- Smart Student Performance Analysis System
-- Proposed Safe Marks Rebalance Script (NOT executed automatically)
-- ============================================================================
-- Purpose:
--   Adjust marks_obtained so all 4 performance categories contain students
--   while keeping all 80 students, 5 subjects, 2 examinations, and 800 marks
--   records intact (no INSERT, no DELETE, no schema changes).
--
-- Consistent Thresholds:
--   - Excellent         : >= 85.00%
--   - Good              : 70.00% to 84.99%
--   - Average           : 50.00% to 69.99%
--   - Needs Improvement : < 50.00%
--
-- Safety:
--   - Wrapped in a transaction (BEGIN ... COMMIT).
--   - Uses an idempotent CTE guard based on each student's current average
--     percentage so running the script more than once will not over-inflate marks.
-- ============================================================================

BEGIN;

WITH student_current_avg AS (
  SELECT
    student_id,
    (SUM(marks_obtained)::numeric / NULLIF(SUM(max_marks), 0)) * 100 AS avg_pct
  FROM public.marks
  GROUP BY student_id
),
adjustments AS (
  SELECT
    student_id,
    CASE
      -- Move students 16..35 from ~66.5–67.5% into Good (72.0–83.5%)
      WHEN student_id BETWEEN 16 AND 35 AND avg_pct < 70.00
        THEN 5 + ((student_id - 16) % 12)
      -- Add spread inside Average (52.5–65.5%) for students 36..60
      WHEN student_id BETWEEN 36 AND 60 AND avg_pct < 53.00
        THEN (student_id - 36) % 15
      -- Add spread inside Needs Improvement (36.5–46.0%) for students 61..80
      WHEN student_id BETWEEN 61 AND 80 AND avg_pct < 38.00
        THEN (student_id - 61) % 10
      ELSE 0
    END AS delta
  FROM student_current_avg
)
UPDATE public.marks m
SET marks_obtained = LEAST(m.max_marks, m.marks_obtained + a.delta)
FROM adjustments a
WHERE m.student_id = a.student_id
  AND a.delta > 0;

-- Verification query using the exact same thresholds as the React dashboard
WITH student_summary AS (
  SELECT
    s.student_id,
    (SUM(m.marks_obtained)::numeric / NULLIF(SUM(m.max_marks), 0)) * 100 AS avg_pct
  FROM public.students s
  JOIN public.marks m ON m.student_id = s.student_id
  GROUP BY s.student_id
),
categorized AS (
  SELECT
    student_id,
    ROUND(avg_pct, 2) AS avg_pct,
    CASE
      WHEN avg_pct >= 85 THEN 'Excellent'
      WHEN avg_pct >= 70 THEN 'Good'
      WHEN avg_pct >= 50 THEN 'Average'
      ELSE 'Needs Improvement'
    END AS category
  FROM student_summary
)
SELECT
  category,
  COUNT(*) AS student_count,
  ROUND(MIN(avg_pct), 2) AS min_avg_pct,
  ROUND(MAX(avg_pct), 2) AS max_avg_pct
FROM categorized
GROUP BY category
ORDER BY MIN(avg_pct) DESC;

COMMIT;
