import {
  isSupabaseConfigured,
  supabase,
  supabaseConfigError,
} from '../lib/supabaseClient';

const PAGE_SIZE = 1000;

/**
 * Fetches all rows from a Supabase table using paginated read-only SELECT queries.
 * Avoids silent truncation if a table exceeds PostgREST's default 1,000-row limit.
 */
async function fetchAllRows(tableName, columns, orderColumn) {
  const allRows = [];
  let from = 0;

  while (true) {
    const to = from + PAGE_SIZE - 1;
    let query = supabase.from(tableName).select(columns).range(from, to);

    if (orderColumn) {
      query = query.order(orderColumn, { ascending: true });
    }

    const { data, error } = await query;

    if (error) {
      const enriched = new Error(
        `Failed to query "${tableName}": ${error.message}`
      );
      enriched.code = error.code;
      enriched.details = error.details;
      enriched.hint = error.hint;
      enriched.table = tableName;
      enriched.isPermissionError =
        error.code === '42501' ||
        error.status === 403 ||
        /permission denied|row-level security/i.test(error.message);
      throw enriched;
    }

    const batch = data || [];
    allRows.push(...batch);

    if (batch.length < PAGE_SIZE) {
      break;
    }
    from += PAGE_SIZE;
  }

  return allRows;
}

/**
 * Read-only fetch of all 5 existing tables from Supabase PostgreSQL.
 * Uses only the exact columns present in the user's schema.
 */
export async function fetchAcademicDataset() {
  if (!isSupabaseConfigured || !supabase) {
    const err = new Error(supabaseConfigError);
    err.isConfigError = true;
    throw err;
  }

  const [students, subjects, examinations, marks, attendance] =
    await Promise.all([
      fetchAllRows(
        'students',
        'student_id, roll_number, full_name, section, email',
        'roll_number'
      ),
      fetchAllRows(
        'subjects',
        'subject_id, subject_code, subject_name',
        'subject_code'
      ),
      fetchAllRows(
        'examinations',
        'exam_id, exam_name, exam_date',
        'exam_date'
      ),
      fetchAllRows(
        'marks',
        'marks_id, student_id, subject_id, exam_id, marks_obtained, max_marks',
        'marks_id'
      ),
      fetchAllRows(
        'attendance',
        'attendance_id, student_id, subject_id, attended_classes, total_classes',
        'attendance_id'
      ),
    ]);

  const isEmptyDataset =
    students.length === 0 &&
    subjects.length === 0 &&
    examinations.length === 0 &&
    marks.length === 0 &&
    attendance.length === 0;

  return {
    students,
    subjects,
    examinations,
    marks,
    attendance,
    isRlsLikelyBlocking: isEmptyDataset,
    fetchedAt: new Date().toISOString(),
  };
}
