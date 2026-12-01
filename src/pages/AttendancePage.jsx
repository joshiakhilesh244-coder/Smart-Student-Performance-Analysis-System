import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  AlertTriangle,
  CheckCircle2,
  Search,
  BookOpen,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
} from 'recharts';
import { useAcademicData } from '../context/AcademicDataContext';
import { ATTENDANCE_THRESHOLD } from '../utils/analytics';
import StatCard from '../components/StatCard';
import AttendanceBadge from '../components/AttendanceBadge';
import {
  ErrorState,
  LoadingState,
  RlsEmptyBanner,
} from '../components/StateFeedback';

export default function AttendancePage() {
  const { dataset, analytics, loading, error, refresh } = useAcademicData();
  const [searchQuery, setSearchQuery] = useState('');
  const [sectionFilter, setSectionFilter] = useState('ALL');
  const [onlyBelow75, setOnlyBelow75] = useState(false);

  const filteredStudents = useMemo(() => {
    if (!analytics) return [];
    const q = searchQuery.trim().toLowerCase();

    return [...analytics.studentSummaries]
      .filter((s) => {
        const matchesSearch =
          !q ||
          s.full_name?.toLowerCase().includes(q) ||
          s.roll_number?.toLowerCase().includes(q);
        const matchesSection =
          sectionFilter === 'ALL' || s.section === sectionFilter;
        const matchesThreshold = !onlyBelow75 || s.isLowAttendance;
        return matchesSearch && matchesSection && matchesThreshold;
      })
      .sort((a, b) => a.attendancePct - b.attendancePct);
  }, [analytics, searchQuery, sectionFilter, onlyBelow75]);

  if (loading && !analytics) {
    return <LoadingState message="Loading attendance records..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={refresh} />;
  }

  if (!analytics) return null;

  const { overview, subjectAttendance, studentSummaries, sections } = analytics;
  const eligibleCount = Math.max(
    0,
    studentSummaries.filter((s) => s.hasAttendance && !s.isLowAttendance).length
  );

  const subjectChartData = subjectAttendance.map((sub) => ({
    code: sub.subject_code,
    name: sub.subject_name,
    attendancePct: sub.averageAttendancePct,
    below75Count: sub.below75Count,
    isLow: sub.isLowAttendance,
  }));

  return (
    <div className="space-y-6">
      {dataset?.isRlsLikelyBlocking && <RlsEmptyBanner />}

      {/* Attendance KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Average Attendance"
          value={`${overview.overallAverageAttendancePct}%`}
          subtitle={`Across ${overview.totalAttendanceRecords} subject records`}
          icon={CalendarCheck}
          tone="indigo"
        />
        <StatCard
          title="Students Below 75%"
          value={overview.lowAttendanceStudentCount}
          subtitle="Require immediate attendance intervention"
          icon={AlertTriangle}
          tone={overview.lowAttendanceStudentCount > 0 ? 'rose' : 'emerald'}
        />
        <StatCard
          title="Eligible Students (≥75%)"
          value={eligibleCount}
          subtitle="Meeting minimum attendance requirement"
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          title="Subjects Monitored"
          value={subjectAttendance.length}
          subtitle="75% minimum institutional threshold"
          icon={BookOpen}
          tone="slate"
        />
      </div>

      {/* Alert Banner when students are below 75% */}
      {overview.lowAttendanceStudentCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-900">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <p className="font-semibold">
                {overview.lowAttendanceStudentCount} student(s) currently have
                overall attendance below {ATTENDANCE_THRESHOLD}%.
              </p>
              <p className="mt-0.5 text-xs text-rose-800">
                Students and subject records below 75% are highlighted in red
                for quick identification.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOnlyBelow75((prev) => !prev)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              onlyBelow75
                ? 'bg-rose-700 text-white hover:bg-rose-800'
                : 'border border-rose-300 bg-white text-rose-700 hover:bg-rose-100'
            }`}
          >
            {onlyBelow75 ? 'Showing Only <75%' : 'Filter <75% Students'}
          </button>
        </div>
      )}

      {/* Subject-Wise Attendance Chart + Summary */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6 lg:col-span-7">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">
              Subject-Wise Attendance Percentage
            </h2>
            <p className="text-xs text-slate-500">
              Dashed line indicates the {ATTENDANCE_THRESHOLD}% minimum threshold
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={subjectChartData}
                margin={{ top: 10, right: 56, left: -12, bottom: 8 }}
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
                  unit="%"
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                  labelFormatter={(_label, payload) =>
                    payload?.[0]?.payload?.name || _label
                  }
                  formatter={(value, _name, item) => [
                    `${value}% (${item.payload.below75Count} students <75%)`,
                    'Avg Attendance',
                  ]}
                />
                <ReferenceLine
                  y={ATTENDANCE_THRESHOLD}
                  stroke="#dc2626"
                  strokeDasharray="4 4"
                  label={{
                    value: '75% Min',
                    position: 'right',
                    fill: '#dc2626',
                    fontSize: 11,
                  }}
                />
                <Bar dataKey="attendancePct" radius={[8, 8, 0, 0]} maxBarSize={52}>
                  {subjectChartData.map((entry) => (
                    <Cell
                      key={entry.code}
                      fill={entry.isLow ? '#dc2626' : '#059669'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs lg:col-span-5">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Subject Breakdown
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {subjectAttendance.map((sub) => (
              <div
                key={sub.subject_id}
                className={`flex items-center justify-between gap-3 px-5 py-3.5 ${
                  sub.isLowAttendance ? 'bg-rose-50/60' : ''
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {sub.subject_name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {sub.subject_code} • {sub.totalAttended}/{sub.totalClasses}{' '}
                    classes •{' '}
                    <span
                      className={
                        sub.below75Count > 0
                          ? 'font-semibold text-rose-600'
                          : 'text-slate-500'
                      }
                    >
                      {sub.below75Count} below 75%
                    </span>
                  </p>
                </div>
                <AttendanceBadge percentage={sub.averageAttendancePct} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Student Attendance Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Student Attendance Percentages
            </h2>
            <p className="text-xs text-slate-500">
              Sorted lowest-first so shortages below 75% appear at the top
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name or roll no..."
                aria-label="Search student attendance"
                className="rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              aria-label="Filter attendance by section"
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="ALL">All Sections</option>
              {sections.map((sec) => (
                <option key={sec} value={sec}>
                  Section {sec}
                </option>
              ))}
            </select>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={onlyBelow75}
                onChange={(e) => setOnlyBelow75(e.target.checked)}
                className="rounded border-slate-300 text-rose-600 focus:ring-rose-500"
              />
              <span>Below 75% only</span>
            </label>
          </div>
        </div>

        {filteredStudents.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No students match the selected attendance filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                  <th className="px-5 py-3.5">Roll No</th>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Section</th>
                  <th className="px-5 py-3.5">Classes Attended</th>
                  <th className="px-5 py-3.5">Attendance %</th>
                  <th className="px-5 py-3.5">Subjects Below 75%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((student) => (
                  <tr
                    key={student.student_id}
                    className={
                      student.isLowAttendance
                        ? 'bg-rose-50/60 hover:bg-rose-50'
                        : 'hover:bg-slate-50/70'
                    }
                  >
                    <td className="tabular-nums whitespace-nowrap px-5 py-3.5 font-medium text-slate-800">
                      {student.roll_number}
                    </td>
                    <td className="px-5 py-3.5">
                      <Link
                        to={`/students/${student.student_id}`}
                        className="font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {student.full_name}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <span className="inline-flex rounded-md bg-white px-2 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                        {student.section}
                      </span>
                    </td>
                    <td className="tabular-nums whitespace-nowrap px-5 py-3.5 text-slate-700">
                      {student.hasAttendance
                        ? `${student.totalAttendedClasses} / ${student.totalClasses}`
                        : '—'}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <AttendanceBadge
                        percentage={
                          student.hasAttendance ? student.attendancePct : null
                        }
                        showStatusLabel
                      />
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      {student.lowAttendanceSubjects.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {student.lowAttendanceSubjects.map((sub) => (
                            <span
                              key={sub.subject_id}
                              className="tabular-nums rounded-md bg-rose-100 px-2 py-0.5 font-medium text-rose-800"
                            >
                              {sub.subject_code}: {sub.percentage}%
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-emerald-700">All ≥ 75%</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
