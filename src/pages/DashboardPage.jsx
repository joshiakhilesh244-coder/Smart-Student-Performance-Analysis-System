import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Award,
  CalendarCheck,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ReferenceLine,
} from 'recharts';
import { useAcademicData } from '../context/AcademicDataContext';
import {
  PERFORMANCE_CATEGORIES,
  buildAcademicAnalytics,
} from '../utils/analytics';
import StatCard from '../components/StatCard';
import CategoryBadge from '../components/CategoryBadge';
import AttendanceBadge from '../components/AttendanceBadge';
import {
  ErrorState,
  LoadingState,
  RlsEmptyBanner,
} from '../components/StateFeedback';

export default function DashboardPage() {
  const { dataset, analytics, loading, error, refresh } = useAcademicData();
  const [selectedSection, setSelectedSection] = useState('ALL');

  const scopedAnalytics = useMemo(() => {
    if (!dataset || !analytics) return null;
    if (selectedSection === 'ALL') return analytics;

    const filteredStudents = dataset.students.filter(
      (s) => s.section === selectedSection
    );
    const allowedIds = new Set(
      filteredStudents.map((s) => String(s.student_id))
    );

    return buildAcademicAnalytics({
      students: filteredStudents,
      subjects: dataset.subjects,
      examinations: dataset.examinations,
      marks: dataset.marks.filter((m) => allowedIds.has(String(m.student_id))),
      attendance: dataset.attendance.filter((a) =>
        allowedIds.has(String(a.student_id))
      ),
    });
  }, [dataset, analytics, selectedSection]);

  if (loading && !analytics) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={refresh} />;
  }

  if (!scopedAnalytics) return null;

  const { overview, subjectPerformance, studentSummaries, sections } =
    scopedAnalytics;

  const topPerformers = [...studentSummaries]
    .filter((s) => s.hasMarks)
    .sort((a, b) => b.averageMarksPct - a.averageMarksPct)
    .slice(0, 5);

  const attentionStudents = [...studentSummaries]
    .filter((s) => s.isLowAttendance || s.category === 'Needs Improvement')
    .sort((a, b) => a.attendancePct - b.attendancePct)
    .slice(0, 5);

  const subjectChartData = subjectPerformance.map((sub) => ({
    code: sub.subject_code,
    name: sub.subject_name,
    averagePct: sub.averageMarksPct,
    records: sub.totalRecords,
  }));

  return (
    <div className="space-y-6">
      {dataset?.isRlsLikelyBlocking && <RlsEmptyBanner />}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-2xs">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            Academic Overview
          </p>
          <p className="text-xs text-slate-500">
            Live metrics computed from {overview.totalMarksRecords} marks and{' '}
            {overview.totalAttendanceRecords} attendance records
          </p>
        </div>

        {sections.length > 0 && (
          <div className="flex items-center gap-2">
            <label
              htmlFor="section-filter"
              className="text-xs font-medium text-slate-600"
            >
              Section:
            </label>
            <select
              id="section-filter"
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="ALL">All Sections</option>
              {sections.map((sec) => (
                <option key={sec} value={sec}>
                  Section {sec}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Primary KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Students"
          value={overview.totalStudents}
          subtitle={`${overview.totalSubjects} subjects • ${overview.totalExaminations} examinations`}
          icon={Users}
          tone="indigo"
        />
        <StatCard
          title="Overall Average Marks"
          value={`${overview.overallAverageMarksPct}%`}
          subtitle={`Across ${overview.totalMarksRecords} recorded exam entries`}
          icon={Award}
          tone="emerald"
        />
        <StatCard
          title="Average Attendance"
          value={`${overview.overallAverageAttendancePct}%`}
          subtitle={`${overview.lowAttendanceStudentCount} student(s) below 75% threshold`}
          icon={CalendarCheck}
          tone={overview.lowAttendanceStudentCount > 0 ? 'amber' : 'emerald'}
        />
      </div>

      {/* Performance Category Counts */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {PERFORMANCE_CATEGORIES.map((cat) => {
          const count = overview.categoryCounts[cat.key] || 0;
          const pct =
            overview.totalStudents > 0
              ? Math.round((count / overview.totalStudents) * 1000) / 10
              : 0;
          return (
            <div
              key={cat.key}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <CategoryBadge category={cat.key} />
                <span className="whitespace-nowrap text-[11px] text-slate-400">
                  {cat.range}
                </span>
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="tabular-nums text-2xl font-bold text-slate-900">
                  {count}
                </span>
                <span className="tabular-nums text-xs font-medium text-slate-500">
                  {pct}% of students
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${cat.barClass}`}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Performance Distribution Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Performance Distribution
              </h2>
              <p className="text-xs text-slate-500">
                Student count by academic performance category
              </p>
            </div>
            <Link
              to="/performance"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              <span>Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={overview.performanceDistribution}
                margin={{ top: 10, right: 16, left: -12, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    fontSize: '12px',
                  }}
                  formatter={(value, _name, item) => [
                    `${value} students (${item.payload.percentage}%)`,
                    'Count',
                  ]}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={56}>
                  {overview.performanceDistribution.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subject-wise Average Marks Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Subject-Wise Average Marks
              </h2>
              <p className="text-xs text-slate-500">
                Average percentage score across all examinations
              </p>
            </div>
            <Link
              to="/performance"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              <span>Compare</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={subjectChartData}
                margin={{ top: 10, right: 16, left: -12, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="code"
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    fontSize: '12px',
                  }}
                  labelFormatter={(_label, payload) =>
                    payload?.[0]?.payload?.name || _label
                  }
                  formatter={(value) => [`${value}%`, 'Average Marks']}
                />
                <ReferenceLine
                  y={overview.overallAverageMarksPct}
                  stroke="#6366f1"
                  strokeDasharray="4 4"
                />
                <Bar
                  dataKey="averagePct"
                  fill="#4f46e5"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={52}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Highlights Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Performers */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4.5 w-4.5 text-emerald-600" />
              <h2 className="text-base font-semibold text-slate-900">
                Top Performing Students
              </h2>
            </div>
            <Link
              to="/students"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              View All
            </Link>
          </div>
          {topPerformers.length === 0 ? (
            <p className="text-sm text-slate-500">No marks records available.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {topPerformers.map((student, idx) => (
                <Link
                  key={student.student_id}
                  to={`/students/${student.student_id}`}
                  className="flex items-center justify-between gap-3 py-3 transition hover:bg-slate-50/70"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="tabular-nums flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {student.full_name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {student.roll_number} • Sec {student.section}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="tabular-nums text-sm font-semibold text-slate-900">
                      {student.averageMarksPct}%
                    </span>
                    <CategoryBadge category={student.category} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Students Needing Attention */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4.5 w-4.5 text-rose-600" />
              <h2 className="text-base font-semibold text-slate-900">
                Attention Required (&lt;75% Attendance or Low Marks)
              </h2>
            </div>
            <Link
              to="/attendance"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              Attendance
            </Link>
          </div>
          {attentionStudents.length === 0 ? (
            <p className="text-sm text-emerald-700">
              All students are meeting attendance and performance benchmarks.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {attentionStudents.map((student) => (
                <Link
                  key={student.student_id}
                  to={`/students/${student.student_id}`}
                  className="flex items-center justify-between gap-3 py-3 transition hover:bg-slate-50/70"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {student.full_name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {student.roll_number} • Avg Marks: {student.averageMarksPct}%
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <AttendanceBadge percentage={student.attendancePct} />
                    <CategoryBadge category={student.category} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
