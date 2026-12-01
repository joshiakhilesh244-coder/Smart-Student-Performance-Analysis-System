import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAcademicAnalytics,
  classifyFromTotals,
  computePercentage,
  getPerformanceCategory,
  getStudentDetail,
} from '../src/utils/analytics.js';

const sampleDataset = {
  students: [
    {
      student_id: 1,
      roll_number: 'CS101',
      full_name: 'Aarav Sharma',
      section: 'A',
      email: 'aarav@college.edu',
    },
    {
      student_id: 2,
      roll_number: 'CS102',
      full_name: 'Priya Nair',
      section: 'A',
      email: 'priya@college.edu',
    },
    {
      student_id: 3,
      roll_number: 'CS103',
      full_name: 'Rohan Verma',
      section: 'B',
      email: 'rohan@college.edu',
    },
    {
      student_id: 4,
      roll_number: 'CS104',
      full_name: 'Sneha Patel',
      section: 'B',
      email: 'sneha@college.edu',
    },
  ],
  subjects: [
    { subject_id: 10, subject_code: 'CS301', subject_name: 'Database Systems' },
    { subject_id: 20, subject_code: 'CS302', subject_name: 'Operating Systems' },
  ],
  examinations: [
    { exam_id: 100, exam_name: 'Midterm', exam_date: '2026-09-15' },
    { exam_id: 200, exam_name: 'Final', exam_date: '2026-11-20' },
  ],
  marks: [
    // Aarav: 90% overall (Excellent)
    { marks_id: 1, student_id: 1, subject_id: 10, exam_id: 100, marks_obtained: 45, max_marks: 50 },
    { marks_id: 2, student_id: 1, subject_id: 20, exam_id: 200, marks_obtained: 90, max_marks: 100 },
    // Priya: 75% overall (Good)
    { marks_id: 3, student_id: 2, subject_id: 10, exam_id: 100, marks_obtained: 38, max_marks: 50 },
    { marks_id: 4, student_id: 2, subject_id: 20, exam_id: 200, marks_obtained: 75, max_marks: 100 },
    // Rohan: 60% overall (Average)
    { marks_id: 5, student_id: 3, subject_id: 10, exam_id: 100, marks_obtained: 30, max_marks: 50 },
    { marks_id: 6, student_id: 3, subject_id: 20, exam_id: 200, marks_obtained: 60, max_marks: 100 },
    // Sneha: 40% overall (Needs Improvement)
    { marks_id: 7, student_id: 4, subject_id: 10, exam_id: 100, marks_obtained: 20, max_marks: 50 },
    { marks_id: 8, student_id: 4, subject_id: 20, exam_id: 200, marks_obtained: 40, max_marks: 100 },
  ],
  attendance: [
    { attendance_id: 1, student_id: 1, subject_id: 10, attended_classes: 36, total_classes: 40 },
    { attendance_id: 2, student_id: 1, subject_id: 20, attended_classes: 38, total_classes: 40 },
    { attendance_id: 3, student_id: 2, subject_id: 10, attended_classes: 32, total_classes: 40 },
    { attendance_id: 4, student_id: 2, subject_id: 20, attended_classes: 28, total_classes: 40 }, // 70% (<75%) in OS
    { attendance_id: 5, student_id: 3, subject_id: 10, attended_classes: 24, total_classes: 40 }, // 60% (<75%)
    { attendance_id: 6, student_id: 3, subject_id: 20, attended_classes: 26, total_classes: 40 }, // 65% (<75%)
    { attendance_id: 7, student_id: 4, subject_id: 10, attended_classes: 34, total_classes: 40 },
    { attendance_id: 8, student_id: 4, subject_id: 20, attended_classes: 34, total_classes: 40 },
  ],
};

test('computePercentage handles zero denominator safely', () => {
  assert.equal(computePercentage(10, 0), 0);
  assert.equal(computePercentage(45, 50), 90);
});

test('getPerformanceCategory classifies all four tiers accurately', () => {
  assert.equal(getPerformanceCategory(92), 'Excellent');
  assert.equal(getPerformanceCategory(85), 'Excellent');
  assert.equal(getPerformanceCategory(84.99), 'Good');
  assert.equal(getPerformanceCategory(74.9), 'Good');
  assert.equal(getPerformanceCategory(70), 'Good');
  assert.equal(getPerformanceCategory(69.99), 'Average');
  assert.equal(getPerformanceCategory(55), 'Average');
  assert.equal(getPerformanceCategory(50), 'Average');
  assert.equal(getPerformanceCategory(49.99), 'Needs Improvement');
  assert.equal(classifyFromTotals(8499, 10000), 'Good');
  assert.equal(classifyFromTotals(6999, 10000), 'Average');
  assert.equal(classifyFromTotals(4999, 10000), 'Needs Improvement');
});

test('buildAcademicAnalytics computes overview, extremes, and attendance thresholds', () => {
  const analytics = buildAcademicAnalytics(sampleDataset);

  assert.equal(analytics.overview.totalStudents, 4);
  assert.equal(analytics.overview.totalSubjects, 2);
  assert.equal(analytics.overview.totalExaminations, 2);
  assert.equal(analytics.overview.overallAverageMarksPct, 66.3);
  assert.equal(analytics.overview.overallAverageAttendancePct, 78.8);

  assert.deepEqual(analytics.overview.categoryCounts, {
    Excellent: 1,
    Good: 1,
    Average: 1,
    'Needs Improvement': 1,
  });

  // Only Rohan has overall attendance < 75% (50/80 = 62.5%), Priya has 60/80 = 75%
  assert.equal(analytics.overview.lowAttendanceStudentCount, 1);

  assert.equal(analytics.overallExtremes.highestMark.percentage, 90);
  assert.equal(analytics.overallExtremes.highestMark.studentName, 'Aarav Sharma');
  assert.equal(analytics.overallExtremes.lowestMark.percentage, 40);
  assert.equal(analytics.overallExtremes.lowestMark.studentName, 'Sneha Patel');
});

test('getStudentDetail returns subject and exam breakdown including low-attendance subjects', () => {
  const analytics = buildAcademicAnalytics(sampleDataset);
  const priya = getStudentDetail(analytics, 2);

  assert.ok(priya);
  assert.equal(priya.summary.full_name, 'Priya Nair');
  assert.equal(priya.summary.attendancePct, 75);
  assert.equal(priya.summary.isLowAttendance, false);
  assert.equal(priya.summary.lowAttendanceSubjects.length, 1);
  assert.equal(priya.summary.lowAttendanceSubjects[0].subject_code, 'CS302');
  assert.equal(priya.subjectBreakdown.length, 2);
  assert.equal(priya.examBreakdown.length, 2);
});
