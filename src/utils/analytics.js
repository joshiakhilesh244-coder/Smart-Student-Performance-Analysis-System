export const ATTENDANCE_THRESHOLD = 75;

export const PERFORMANCE_CATEGORIES = [
  {
    key: 'Excellent',
    label: 'Excellent',
    range: '85% – 100%',
    minPct: 85,
    color: '#059669',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20',
    barClass: 'bg-emerald-500',
  },
  {
    key: 'Good',
    label: 'Good',
    range: '70% – 84.99%',
    minPct: 70,
    color: '#4f46e5',
    badgeClass: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/20',
    barClass: 'bg-indigo-500',
  },
  {
    key: 'Average',
    label: 'Average',
    range: '50% – 69.99%',
    minPct: 50,
    color: '#d97706',
    badgeClass: 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20',
    barClass: 'bg-amber-500',
  },
  {
    key: 'Needs Improvement',
    label: 'Needs Improvement',
    range: 'Below 50%',
    minPct: 0,
    color: '#dc2626',
    badgeClass: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20',
    barClass: 'bg-rose-500',
  },
];

export function roundToOne(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 10) / 10;
}

export function computeExactPercentage(obtained, total) {
  const num = Number(obtained) || 0;
  const den = Number(total) || 0;
  if (den <= 0) return 0;
  return (num / den) * 100;
}

export function computePercentage(obtained, total) {
  return roundToOne(computeExactPercentage(obtained, total));
}

export function getPerformanceCategory(percentage) {
  const pct = Number(percentage) || 0;
  if (pct >= 85) return 'Excellent';
  if (pct >= 70) return 'Good';
  if (pct >= 50) return 'Average';
  return 'Needs Improvement';
}

export function classifyFromTotals(obtained, total) {
  return getPerformanceCategory(computeExactPercentage(obtained, total));
}

export function getCategoryMeta(categoryKey) {
  return (
    PERFORMANCE_CATEGORIES.find((c) => c.key === categoryKey) || {
      key: categoryKey || 'N/A',
      label: categoryKey || 'No Data',
      range: '—',
      color: '#64748b',
      badgeClass: 'bg-slate-100 text-slate-600 ring-1 ring-slate-300',
      barClass: 'bg-slate-400',
    }
  );
}

function createEmptyCategoryCounts() {
  return {
    Excellent: 0,
    Good: 0,
    Average: 0,
    'Needs Improvement': 0,
  };
}

function enrichMarkRecord(record, studentMap, subjectMap, examMap) {
  const student = studentMap.get(String(record.student_id));
  const subject = subjectMap.get(String(record.subject_id));
  const exam = examMap.get(String(record.exam_id));
  const obtained = Number(record.marks_obtained) || 0;
  const max = Number(record.max_marks) || 0;

  return {
    ...record,
    marks_obtained: obtained,
    max_marks: max,
    percentage: computePercentage(obtained, max),
    studentName: student?.full_name || 'Unknown Student',
    rollNumber: student?.roll_number || '—',
    section: student?.section || '—',
    subjectName: subject?.subject_name || 'Unknown Subject',
    subjectCode: subject?.subject_code || '—',
    examName: exam?.exam_name || 'Unknown Exam',
    examDate: exam?.exam_date || null,
  };
}

/**
 * Computes all dashboard, student, performance, and attendance analytics
 * from the 5 database tables.
 */
export function buildAcademicAnalytics({
  students = [],
  subjects = [],
  examinations = [],
  marks = [],
  attendance = [],
}) {
  const studentMap = new Map(students.map((s) => [String(s.student_id), s]));
  const subjectMap = new Map(subjects.map((s) => [String(s.subject_id), s]));
  const examMap = new Map(examinations.map((e) => [String(e.exam_id), e]));

  const sortedExams = [...examinations].sort((a, b) => {
    const da = a.exam_date ? new Date(a.exam_date).getTime() : 0;
    const db = b.exam_date ? new Date(b.exam_date).getTime() : 0;
    return da - db;
  });

  const enrichedMarks = marks.map((m) =>
    enrichMarkRecord(m, studentMap, subjectMap, examMap)
  );

  // Group marks & attendance by student_id
  const marksByStudent = new Map();
  for (const m of enrichedMarks) {
    const key = String(m.student_id);
    if (!marksByStudent.has(key)) marksByStudent.set(key, []);
    marksByStudent.get(key).push(m);
  }

  const attendanceByStudent = new Map();
  for (const a of attendance) {
    const key = String(a.student_id);
    if (!attendanceByStudent.has(key)) attendanceByStudent.set(key, []);
    attendanceByStudent.get(key).push(a);
  }

  // Per-student summary
  const categoryCounts = createEmptyCategoryCounts();
  let totalObtainedAll = 0;
  let totalMaxAll = 0;
  let totalAttendedAll = 0;
  let totalClassesAll = 0;
  let lowAttendanceStudentCount = 0;

  const rawStudentSummaries = students.map((student) => {
    const key = String(student.student_id);
    const sMarks = marksByStudent.get(key) || [];
    const sAtt = attendanceByStudent.get(key) || [];

    let obtainedSum = 0;
    let maxSum = 0;
    let highestRecord = null;
    let lowestRecord = null;

    for (const m of sMarks) {
      obtainedSum += m.marks_obtained;
      maxSum += m.max_marks;
      if (!highestRecord || m.percentage > highestRecord.percentage) {
        highestRecord = m;
      }
      if (!lowestRecord || m.percentage < lowestRecord.percentage) {
        lowestRecord = m;
      }
    }

    totalObtainedAll += obtainedSum;
    totalMaxAll += maxSum;

    const averageMarksPct =
      maxSum > 0 ? computePercentage(obtainedSum, maxSum) : 0;
    const hasMarks = sMarks.length > 0 && maxSum > 0;
    const category = hasMarks
      ? classifyFromTotals(obtainedSum, maxSum)
      : 'No Data';
    if (hasMarks && categoryCounts[category] !== undefined) {
      categoryCounts[category] += 1;
    }

    let attendedSum = 0;
    let classesSum = 0;
    const lowSubjects = [];

    for (const a of sAtt) {
      const attended = Number(a.attended_classes) || 0;
      const total = Number(a.total_classes) || 0;
      attendedSum += attended;
      classesSum += total;
      const subjPct = computePercentage(attended, total);
      if (total > 0 && subjPct < ATTENDANCE_THRESHOLD) {
        const subj = subjectMap.get(String(a.subject_id));
        lowSubjects.push({
          subject_id: a.subject_id,
          subject_code: subj?.subject_code || '—',
          subject_name: subj?.subject_name || 'Unknown Subject',
          attended_classes: attended,
          total_classes: total,
          percentage: subjPct,
        });
      }
    }

    totalAttendedAll += attendedSum;
    totalClassesAll += classesSum;

    const attendancePct =
      classesSum > 0 ? computePercentage(attendedSum, classesSum) : 0;
    const hasAttendance = sAtt.length > 0 && classesSum > 0;
    const isLowAttendance = hasAttendance && attendancePct < ATTENDANCE_THRESHOLD;
    if (isLowAttendance) {
      lowAttendanceStudentCount += 1;
    }

    return {
      ...student,
      averageMarksPct,
      totalMarksObtained: obtainedSum,
      totalMaxMarks: maxSum,
      marksCount: sMarks.length,
      hasMarks,
      category,
      highestRecord,
      lowestRecord,
      attendancePct,
      totalAttendedClasses: attendedSum,
      totalClasses: classesSum,
      hasAttendance,
      isLowAttendance,
      lowAttendanceSubjects: lowSubjects,
    };
  });

  // Assign academic ranks based on averageMarksPct descending
  const rankedIds = [...rawStudentSummaries]
    .filter((s) => s.hasMarks)
    .sort((a, b) => b.averageMarksPct - a.averageMarksPct)
    .map((s, idx) => [String(s.student_id), idx + 1]);
  const rankMap = new Map(rankedIds);

  const studentSummaries = rawStudentSummaries.map((s) => ({
    ...s,
    rank: rankMap.get(String(s.student_id)) || null,
  }));

  const studentSummaryMap = new Map(
    studentSummaries.map((s) => [String(s.student_id), s])
  );

  // Subject-wise performance
  const subjectPerformance = subjects.map((subject) => {
    const subKey = String(subject.subject_id);
    const subMarks = enrichedMarks.filter((m) => String(m.subject_id) === subKey);

    let obtainedSum = 0;
    let maxSum = 0;
    let highest = null;
    let lowest = null;

    // Group by student for per-subject category counts
    const perStudent = new Map();
    for (const m of subMarks) {
      obtainedSum += m.marks_obtained;
      maxSum += m.max_marks;
      if (!highest || m.percentage > highest.percentage) highest = m;
      if (!lowest || m.percentage < lowest.percentage) lowest = m;

      const sKey = String(m.student_id);
      const prev = perStudent.get(sKey) || { obtained: 0, max: 0 };
      prev.obtained += m.marks_obtained;
      prev.max += m.max_marks;
      perStudent.set(sKey, prev);
    }

    const subCategories = createEmptyCategoryCounts();
    for (const val of perStudent.values()) {
      if (val.max > 0) {
        const cat = classifyFromTotals(val.obtained, val.max);
        subCategories[cat] += 1;
      }
    }

    const averageMarksPct =
      maxSum > 0 ? computePercentage(obtainedSum, maxSum) : 0;

    return {
      ...subject,
      averageMarksPct,
      totalMarksObtained: obtainedSum,
      totalMaxMarks: maxSum,
      totalRecords: subMarks.length,
      studentCount: perStudent.size,
      highestScore: highest,
      lowestScore: lowest,
      categoryCounts: subCategories,
    };
  });

  // Examination-wise performance
  const examPerformance = sortedExams.map((exam) => {
    const examKey = String(exam.exam_id);
    const exMarks = enrichedMarks.filter((m) => String(m.exam_id) === examKey);

    let obtainedSum = 0;
    let maxSum = 0;
    let highest = null;
    let lowest = null;

    const perStudent = new Map();
    for (const m of exMarks) {
      obtainedSum += m.marks_obtained;
      maxSum += m.max_marks;
      if (!highest || m.percentage > highest.percentage) highest = m;
      if (!lowest || m.percentage < lowest.percentage) lowest = m;

      const sKey = String(m.student_id);
      const prev = perStudent.get(sKey) || { obtained: 0, max: 0 };
      prev.obtained += m.marks_obtained;
      prev.max += m.max_marks;
      perStudent.set(sKey, prev);
    }

    const exCategories = createEmptyCategoryCounts();
    for (const val of perStudent.values()) {
      if (val.max > 0) {
        const cat = classifyFromTotals(val.obtained, val.max);
        exCategories[cat] += 1;
      }
    }

    return {
      ...exam,
      averageMarksPct: maxSum > 0 ? computePercentage(obtainedSum, maxSum) : 0,
      totalRecords: exMarks.length,
      studentCount: perStudent.size,
      highestScore: highest,
      lowestScore: lowest,
      categoryCounts: exCategories,
    };
  });

  // Overall extremes
  let overallHighestMark = null;
  let overallLowestMark = null;
  for (const m of enrichedMarks) {
    if (!overallHighestMark || m.percentage > overallHighestMark.percentage) {
      overallHighestMark = m;
    }
    if (!overallLowestMark || m.percentage < overallLowestMark.percentage) {
      overallLowestMark = m;
    }
  }

  const studentsWithMarks = studentSummaries.filter((s) => s.hasMarks);
  const topStudent =
    studentsWithMarks.length > 0
      ? studentsWithMarks.reduce((best, cur) =>
          cur.averageMarksPct > best.averageMarksPct ? cur : best
        )
      : null;
  const lowestStudent =
    studentsWithMarks.length > 0
      ? studentsWithMarks.reduce((worst, cur) =>
          cur.averageMarksPct < worst.averageMarksPct ? cur : worst
        )
      : null;

  // Subject-wise attendance & detailed records
  const attendanceDetails = attendance.map((a) => {
    const student = studentMap.get(String(a.student_id));
    const subject = subjectMap.get(String(a.subject_id));
    const attended = Number(a.attended_classes) || 0;
    const total = Number(a.total_classes) || 0;
    const percentage = computePercentage(attended, total);
    return {
      ...a,
      attended_classes: attended,
      total_classes: total,
      percentage,
      isLow: total > 0 && percentage < ATTENDANCE_THRESHOLD,
      studentName: student?.full_name || 'Unknown Student',
      rollNumber: student?.roll_number || '—',
      section: student?.section || '—',
      subjectName: subject?.subject_name || 'Unknown Subject',
      subjectCode: subject?.subject_code || '—',
    };
  });

  const subjectAttendance = subjects.map((subject) => {
    const subKey = String(subject.subject_id);
    const subRows = attendanceDetails.filter(
      (a) => String(a.subject_id) === subKey
    );

    let attendedSum = 0;
    let classesSum = 0;
    let below75Count = 0;

    for (const row of subRows) {
      attendedSum += row.attended_classes;
      classesSum += row.total_classes;
      if (row.isLow) below75Count += 1;
    }

    const averageAttendancePct =
      classesSum > 0 ? computePercentage(attendedSum, classesSum) : 0;

    return {
      ...subject,
      totalAttended: attendedSum,
      totalClasses: classesSum,
      averageAttendancePct,
      recordCount: subRows.length,
      below75Count,
      isLowAttendance: classesSum > 0 && averageAttendancePct < ATTENDANCE_THRESHOLD,
    };
  });

  const sections = [...new Set(students.map((s) => s.section).filter(Boolean))].sort();

  const totalWithMarks = studentsWithMarks.length;
  const performanceDistribution = PERFORMANCE_CATEGORIES.map((cat) => ({
    category: cat.key,
    range: cat.range,
    count: categoryCounts[cat.key],
    percentage:
      totalWithMarks > 0
        ? computePercentage(categoryCounts[cat.key], totalWithMarks)
        : 0,
    color: cat.color,
  }));

  return {
    raw: {
      students,
      subjects,
      examinations: sortedExams,
      marks: enrichedMarks,
      attendance: attendanceDetails,
    },
    sections,
    overview: {
      totalStudents: students.length,
      totalSubjects: subjects.length,
      totalExaminations: sortedExams.length,
      totalMarksRecords: marks.length,
      totalAttendanceRecords: attendance.length,
      overallAverageMarksPct: computePercentage(totalObtainedAll, totalMaxAll),
      overallAverageAttendancePct: computePercentage(
        totalAttendedAll,
        totalClassesAll
      ),
      categoryCounts,
      performanceDistribution,
      lowAttendanceStudentCount,
    },
    studentSummaries,
    studentSummaryMap,
    subjectPerformance,
    examPerformance,
    overallExtremes: {
      highestMark: overallHighestMark,
      lowestMark: overallLowestMark,
      topStudent,
      lowestStudent,
    },
    subjectAttendance,
    attendanceDetails,
  };
}

/**
 * Extracts full subject-wise and exam-wise breakdown for a single student.
 */
export function getStudentDetail(analytics, studentId) {
  if (!analytics || !studentId) return null;

  const summary = analytics.studentSummaryMap.get(String(studentId));
  if (!summary) return null;

  const { subjects, examinations, marks, attendance } = analytics.raw;
  const studentMarks = marks.filter(
    (m) => String(m.student_id) === String(studentId)
  );
  const studentAttendance = attendance.filter(
    (a) => String(a.student_id) === String(studentId)
  );

  const attendanceBySubject = new Map(
    studentAttendance.map((a) => [String(a.subject_id), a])
  );

  const subjectBreakdown = subjects.map((subject) => {
    const subKey = String(subject.subject_id);
    const subMarks = studentMarks.filter((m) => String(m.subject_id) === subKey);
    const att = attendanceBySubject.get(subKey);

    let obtainedSum = 0;
    let maxSum = 0;
    const examScores = {};

    for (const exam of examinations) {
      const match = subMarks.find(
        (m) => String(m.exam_id) === String(exam.exam_id)
      );
      if (match) {
        examScores[String(exam.exam_id)] = {
          marks_obtained: match.marks_obtained,
          max_marks: match.max_marks,
          percentage: match.percentage,
        };
        obtainedSum += match.marks_obtained;
        maxSum += match.max_marks;
      }
    }

    const averagePct =
      maxSum > 0 ? computePercentage(obtainedSum, maxSum) : null;

    return {
      subject_id: subject.subject_id,
      subject_code: subject.subject_code,
      subject_name: subject.subject_name,
      examScores,
      totalObtained: obtainedSum,
      totalMax: maxSum,
      averagePct,
      category:
        maxSum > 0 ? classifyFromTotals(obtainedSum, maxSum) : 'No Data',
      attended_classes: att?.attended_classes ?? null,
      total_classes: att?.total_classes ?? null,
      attendancePct: att?.percentage ?? null,
      isLowAttendance: att ? att.isLow : false,
    };
  });

  const examBreakdown = examinations.map((exam) => {
    const exMarks = studentMarks.filter(
      (m) => String(m.exam_id) === String(exam.exam_id)
    );
    const obtainedSum = exMarks.reduce((acc, m) => acc + m.marks_obtained, 0);
    const maxSum = exMarks.reduce((acc, m) => acc + m.max_marks, 0);
    const averagePct =
      maxSum > 0 ? computePercentage(obtainedSum, maxSum) : null;

    return {
      ...exam,
      totalObtained: obtainedSum,
      totalMax: maxSum,
      averagePct,
      subjectCount: exMarks.length,
      category:
        maxSum > 0 ? classifyFromTotals(obtainedSum, maxSum) : 'No Data',
    };
  });

  // Chart-friendly dataset: each subject with its exam percentages
  const chartData = subjectBreakdown.map((item) => {
    const row = {
      subjectCode: item.subject_code,
      subjectName: item.subject_name,
      averagePct: item.averagePct ?? 0,
      attendancePct: item.attendancePct ?? 0,
    };
    for (const exam of examinations) {
      const score = item.examScores[String(exam.exam_id)];
      row[exam.exam_name] = score ? score.percentage : 0;
    }
    return row;
  });

  return {
    summary,
    examinations,
    subjectBreakdown,
    examBreakdown,
    chartData,
    marks: studentMarks,
    attendance: studentAttendance,
  };
}
