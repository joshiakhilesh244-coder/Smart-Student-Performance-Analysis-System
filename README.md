# Smart Student Performance Analysis System

A college Database Management Systems (DBMS) web application built with **React + Vite**, **Tailwind CSS**, **Recharts**, and **Supabase PostgreSQL**.

## Technology Stack

- **Frontend:** React, Vite, JavaScript, React Router
- **Styling:** Tailwind CSS
- **Charts:** Recharts
- **Icons:** Lucide React
- **Database:** Supabase PostgreSQL (`@supabase/supabase-js`)

## Existing Database Schema (Read-Only Client Access)

The application connects directly to your existing Supabase tables without creating, modifying, or deleting any tables or rows:

1. `students` (`student_id`, `roll_number`, `full_name`, `section`, `email`)
2. `subjects` (`subject_id`, `subject_code`, `subject_name`)
3. `examinations` (`exam_id`, `exam_name`, `exam_date`)
4. `marks` (`marks_id`, `student_id`, `subject_id`, `exam_id`, `marks_obtained`, `max_marks`)
5. `attendance` (`attendance_id`, `student_id`, `subject_id`, `attended_classes`, `total_classes`)

## Features

1. **Dashboard (`/`)** — Total students, overall average marks, average attendance, performance category counts (`Excellent`, `Good`, `Average`, `Needs Improvement`), performance distribution chart, and subject-wise average marks chart.
2. **Students (`/students` & `/students/:studentId`)** — Searchable directory by name and roll number, section/category filters, average marks & attendance per student, and an individual student report page.
3. **Performance (`/performance`)** — Subject-wise performance, examination-wise performance, highest & lowest marks highlights, and category breakdown.
4. **Attendance (`/attendance`)** — Student attendance percentages, subject-wise attendance chart & table, and automatic highlighting of any attendance below `75%`.

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Fill in your Supabase project credentials from **Supabase Dashboard → Project Settings → API**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY` *(use the public `anon` key only — never use the `service_role` or secret key)*
3. **Start the development server:**
   ```bash
   npm run dev
   ```
4. **Build for production / run analytics tests:**
   ```bash
   npm test
   npm run build
   ```

## Supabase Permissions / Row-Level Security (RLS) Note

Because the React app runs in the browser using your public `anon` key, it performs read-only `SELECT` queries. If Row-Level Security (RLS) is enabled on your tables without read policies, Supabase will block reads or return `0` rows.

If needed, add read-only `SELECT` policies for the `anon` role in **Supabase Dashboard → SQL Editor** (this does not alter your tables or data):

```sql
CREATE POLICY "Allow public read on students" ON students FOR SELECT TO anon USING (true);
CREATE POLICY "Allow public read on subjects" ON subjects FOR SELECT TO anon USING (true);
CREATE POLICY "Allow public read on examinations" ON examinations FOR SELECT TO anon USING (true);
CREATE POLICY "Allow public read on marks" ON marks FOR SELECT TO anon USING (true);
CREATE POLICY "Allow public read on attendance" ON attendance FOR SELECT TO anon USING (true);
```
