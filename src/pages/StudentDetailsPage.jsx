import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Mail,
  Hash,
  Layers,
  Award,
  CalendarCheck,
  AlertTriangle,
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
  Legend,
} from 'recharts';
import { useAcademicData } from '../context/AcademicDataContext';
import { getStudentDetail } from '../utils/analytics';
import StatCard from '../components/StatCard';
import CategoryBadge from '../components/CategoryBadge';
import AttendanceBadge from '../components/AttendanceBadge';
import { ErrorState, LoadingState } from '../components/StateFeedback';

const EXAM_COLORS = ['#4f46e5', '#059669', '#d97706', '#0284c7'];

export default function StudentDetailsPage() {
  const { studentId } = useParams();
  const { analytics, loading, error, refresh } = useAcademicData();

  if (loading && !analytics) {
    return <LoadingState message="Loading student performance report..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={refresh} />;
  }

  const detail = getStudentDetail(analytics, studentId);

  if (!detail) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-base font-semibold text-slate-900">
          Student not found
        </p>
        <p className="mt-1 text-sm text-slate-500">
          No student record matched ID &ldquo;{studentId}&rdquo;.
        </p>
        <Link
          to="/students"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Students</span>
        </Link>
      </div>
    );
  }

  const { summary, examinations, subjectBreakdown, examBreakdown, chartData } =
    detail;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/students"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Students Directory</span>
        </Link>
      </div>

      {/* Student Profile Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                {summary.full_name}
              </h2>
              <CategoryBadge category={summary.category} />
              {summary.rank && (
                <span className="tabular-nums rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  Class Rank #{summary.rank}
                </span>
              )}
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Hash className="h-3.5 w-3.5 text-slate-400" />
                Roll No: <strong className="text-slate-800">{summary.roll_number}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-slate-400" />
                Section: <strong className="text-slate-800">{summary.section}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                <span>{summary.email}</span>
              </span>
            </div>
          </div>
          <div className="shrink-0">
            <AttendanceBadge
              percentage={summary.hasAttendance ? summary.attendancePct : null}
              showStatusLabel
            />
          </div>
        </div>
      </div>

      {/* Low Attendance Alert */}
      {(summary.isLowAttendance || summary.lowAttendanceSubjects.length > 0) && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-semibold">
              Attendance Shortage Alert (Below 75%)
            </p>
            <p className="mt-1 text-xs text-rose-800">
              {summary.isLowAttendance
                ? `Overall attendance is ${summary.attendancePct}% (${summary.totalAttendedClasses}/${summary.totalClasses} classes). `
                : ''}
              {summary.lowAttendanceSubjects.length > 0 &&
                `Below 75% in: ${summary.lowAttendanceSubjects
                  .map((s) => `${s.subject_code} (${s.percentage}%)`)
                  .join(', ')}.`}
            </p>
          </div>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Average Marks"
          value={summary.hasMarks ? `${summary.averageMarksPct}%` : '—'}
          subtitle={`${summary.totalMarksObtained} / ${summary.totalMaxMarks} total marks`}
          icon={Award}
          tone="indigo"
        />
        <StatCard
          title="Overall Attendance"
          value={summary.hasAttendance ? `${summary.attendancePct}%` : '—'}
          subtitle={`${summary.totalAttendedClasses} / ${summary.totalClasses} classes attended`}
          icon={CalendarCheck}
          tone={summary.isLowAttendance ? 'rose' : 'emerald'}
        />
        <StatCard
          title="Best Subject Score"
          value={
            summary.highestRecord ? `${summary.highestRecord.percentage}%` : '—'
          }
          subtitle={
            summary.highestRecord
              ? `${summary.highestRecord.subjectCode} (${summary.highestRecord.examName})`
              : 'No marks recorded'
          }
          icon={BookOpen}
          tone="emerald"
        />
        <StatCard
          title="Lowest Subject Score"
          value={
            summary.lowestRecord ? `${summary.lowestRecord.percentage}%` : '—'
          }
          subtitle={
            summary.lowestRecord
              ? `${summary.lowestRecord.subjectCode} (${summary.lowestRecord.examName})`
              : 'No marks recorded'
          }
          icon={AlertTriangle}
          tone="amber"
        />
      </div>

      {/* Subject-wise Exam Comparison Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-slate-900">
            Subject-Wise Examination Scores
          </h3>
          <p className="text-xs text-slate-500">
            Percentage scored across each examination by subject
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 16, left: -12, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="subjectCode"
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
                  payload?.[0]?.payload?.subjectName || _label
                }
                formatter={(value, name) => [`${value}%`, name]}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              {examinations.map((exam, idx) => (
                <Bar
                  key={exam.exam_id}
                  dataKey={exam.exam_name}
                  fill={EXAM_COLORS[idx % EXAM_COLORS.length]}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Exam Summary Cards */}
      {examBreakdown.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {examBreakdown.map((exam) => (
            <div
              key={exam.exam_id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">
                    {exam.exam_name}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {exam.exam_date
                      ? new Date(exam.exam_date).toLocaleDateString()
                      : 'Date not set'}
                  </p>
                </div>
                <CategoryBadge category={exam.category} />
              </div>
              <div className="mt-4 flex items-baseline justify-between">
                <span className="tabular-nums text-2xl font-bold text-slate-900">
                  {exam.averagePct !== null ? `${exam.averagePct}%` : '—'}
                </span>
                <span className="tabular-nums text-xs text-slate-500">
                  {exam.totalObtained} / {exam.totalMax} marks ({exam.subjectCount}{' '}
                  subjects)
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Subject-wise Marks & Attendance Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="text-base font-semibold text-slate-900">
            Subject-Wise Marks &amp; Attendance Breakdown
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                <th className="px-5 py-3.5">Subject</th>
                {examinations.map((exam) => (
                  <th key={exam.exam_id} className="px-5 py-3.5">
                    {exam.exam_name}
                  </th>
                ))}
                <th className="px-5 py-3.5">Subject Avg</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Classes Attended</th>
                <th className="px-5 py-3.5">Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {subjectBreakdown.map((row) => (
                <tr
                  key={row.subject_id}
                  className={row.isLowAttendance ? 'bg-rose-50/40' : ''}
                >
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">
                      {row.subject_name}
                    </p>
                    <p className="text-xs text-slate-500">{row.subject_code}</p>
                  </td>
                  {examinations.map((exam) => {
                    const score = row.examScores[String(exam.exam_id)];
                    return (
                      <td
                        key={exam.exam_id}
                        className="tabular-nums whitespace-nowrap px-5 py-3.5 text-slate-700"
                      >
                        {score ? (
                          <div>
                            <span className="font-semibold text-slate-900">
                              {score.marks_obtained}/{score.max_marks}
                            </span>
                            <span className="ml-1.5 text-xs text-slate-500">
                              ({score.percentage}%)
                            </span>
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                    );
                  })}
                  <td className="tabular-nums whitespace-nowrap px-5 py-3.5 font-semibold text-slate-900">
                    {row.averagePct !== null ? `${row.averagePct}%` : '—'}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <CategoryBadge category={row.category} />
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-5 py-3.5 text-slate-700">
                    {row.attended_classes !== null
                      ? `${row.attended_classes} / ${row.total_classes}`
                      : '—'}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <AttendanceBadge percentage={row.attendancePct} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
