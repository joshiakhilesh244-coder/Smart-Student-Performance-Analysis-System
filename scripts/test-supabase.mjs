import { createClient } from '@supabase/supabase-js';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const envPath = resolve(process.cwd(), '.env');
if (existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

const supabaseUrl = process.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

console.log('--- Supabase Connectivity Check ---');
console.log('VITE_SUPABASE_URL:', supabaseUrl || '(missing)');

if (
  !supabaseAnonKey ||
  supabaseAnonKey.includes('PASTE_MY_PUBLISHABLE_KEY_HERE') ||
  supabaseAnonKey.includes('your-supabase-anon-public-key')
) {
  console.error(
    'FAIL: VITE_SUPABASE_ANON_KEY in .env is still a placeholder or missing.'
  );
  console.error(
    'Action needed: Replace PASTE_MY_PUBLISHABLE_KEY_HERE in .env with your Supabase publishable key, then re-run: npm run check:db'
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

const TABLES = [
  {
    name: 'students',
    columns: 'student_id, roll_number, full_name, section, email',
    expected: 80,
  },
  {
    name: 'subjects',
    columns: 'subject_id, subject_code, subject_name',
    expected: 5,
  },
  {
    name: 'examinations',
    columns: 'exam_id, exam_name, exam_date',
    expected: 2,
  },
  {
    name: 'marks',
    columns: 'marks_id, student_id, subject_id, exam_id, marks_obtained, max_marks',
    expected: 800,
  },
  {
    name: 'attendance',
    columns: 'attendance_id, student_id, subject_id, attended_classes, total_classes',
    expected: 400,
  },
];

let hasFailure = false;

for (const table of TABLES) {
  const { data, error, count } = await supabase
    .from(table.name)
    .select(table.columns, { count: 'exact' })
    .range(0, 999);

  if (error) {
    hasFailure = true;
    console.error(`FAIL [${table.name}]: ${error.message} (code: ${error.code || 'n/a'})`);
    continue;
  }

  const fetched = data?.length ?? 0;
  const totalCount = count ?? fetched;
  const status = totalCount > 0 ? 'PASS' : 'WARN (0 rows — check RLS SELECT policy)';
  console.log(
    `${status} [${table.name}]: fetched ${fetched} rows (exact count: ${totalCount}, expected: ${table.expected})`
  );

  if (totalCount === 0) {
    hasFailure = true;
  }
}

if (hasFailure) {
  process.exit(1);
}

console.log('ALL CHECKS PASSED: Connected to Supabase and retrieved all 5 tables.');
