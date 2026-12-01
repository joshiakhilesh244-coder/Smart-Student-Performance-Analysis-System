import { Link } from 'react-router-dom';
import { Trophy, TrendingDown, BookOpen, FileSpreadsheet } from 'lucide-react';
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
import { PERFORMANCE_CATEGORIES } from '../utils/analytics';
import CategoryBadge from '../components/CategoryBadge';
import {
  ErrorState,
  LoadingState,
  RlsEmptyBanner,
} from '../components/StateFeedback';

export default function PerformancePage() {
  const { dataset, analytics, loading, error, refresh } = useAcademicData();

  if (loading && !analytics) {
    return <LoadingState message="Analyzing academic performance..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={refresh} />;
  }

  if (!analytics) return null;

  const {
    overview,
    subjectPerformance,
    examPerformance,
    overallExtremes,
  } = analytics;

  const subjectChartData = subjectPerformance.map((sub) => ({
    code: sub.subject_code,
    name: sub.subject_name,
    Average: sub.averageMarksPct,
    Highest: sub.highestScore?.percentage ?? 0,
    Lowest: sub.lowestScore?.percentage ?? 0,
  }));

  const examChartData = examPerformance.map((ex) => ({
    name: ex.exam_name,
    Average: ex.averageMarksPct,
    Highest: ex.highestScore?.percentage ?? 0,
    Lowest: ex.lowestScore?.percentage ?? 0,
  }));

  return (
    <div className="space-y-6">
      {dataset?.isRlsLikelyBlocking && <RlsEmptyBanner />}

      {/* Highest & Lowest Highlights */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-2xs">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-wide text-emerald-700 uppercase">
                Highest Recorded Mark
              </p>
              {overallExtremes.highestMark ? (
                <>
                  <p className="tabular-nums mt-2 text-2xl font-bold text-slate-900">
                    {overallExtremes.highestMark.marks_obtained} /{' '}
                    {overallExtremes.highestMark.max_marks}{' '}
                    <span className="text-base font-semibold text-emerald-600">
                      ({overallExtremes.highestMark.percentage}%)
                    </span>
                  </p>
                  <p className="mt-2 text-xs text-slate-600">
                    <Link
                      to={`/students/${overallExtremes.highestMark.student_id}`}
                      className="font-semibold text-indigo-600 hover:underline"
                    >
                      {overallExtremes.highestMark.studentName}
                    </Link>{' '}
                    ({overallExtremes.highestMark.rollNumber}) •{' '}
                    {overallExtremes.highestMark.subjectName} •{' '}
                    {overallExtremes.highestMark.examName}
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm text-slate-500">No marks recorded</p>
              )}
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Trophy className="h-5 w-5" />
            </div>
          </div>
          {overallExtremes.topStudent && (
            <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
              Top Overall Student:{' '}
              <Link
                to={`/students/${overallExtremes.topStudent.student_id}`}
                className="font-semibold text-slate-900 hover:text-indigo-600"
              >
                {overallExtremes.topStudent.full_name}
              </Link>{' '}
              (<span className="tabular-nums font-semibold">{overallExtremes.topStudent.averageMarksPct}%</span> avg)
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-2xs">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-wide text-rose-700 uppercase">
                Lowest Recorded Mark
              </p>
              {overallExtremes.lowestMark ? (
                <>
                  <p className="tabular-nums mt-2 text-2xl font-bold text-slate-900">
                    {overallExtremes.lowestMark.marks_obtained} /{' '}
                    {overallExtremes.lowestMark.max_marks}{' '}
                    <span className="text-base font-semibold text-rose-600">
                      ({overallExtremes.lowestMark.percentage}%)
                    </span>
                  </p>
                  <p className="mt-2 text-xs text-slate-600">
                    <Link
                      to={`/students/${overallExtremes.lowestMark.student_id}`}
                      className="font-semibold text-indigo-600 hover:underline"
                    >
                      {overallExtremes.lowestMark.studentName}
                    </Link>{' '}
                    ({overallExtremes.lowestMark.rollNumber}) •{' '}
                    {overallExtremes.lowestMark.subjectName} •{' '}
                    {overallExtremes.lowestMark.examName}
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm text-slate-500">No marks recorded</p>
              )}
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <TrendingDown className="h-5 w-5" />
            </div>
          </div>
          {overallExtremes.lowestStudent && (
            <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
              Lowest Overall Student:{' '}
              <Link
                to={`/students/${overallExtremes.lowestStudent.student_id}`}
                className="font-semibold text-slate-900 hover:text-indigo-600"
              >
                {overallExtremes.lowestStudent.full_name}
              </Link>{' '}
              (<span className="tabular-nums font-semibold">{overallExtremes.lowestStudent.averageMarksPct}%</span> avg)
            </div>
          )}
        </div>
      </div>

      {/* Performance Categories Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Performance Categories Overview
        </h2>
        <p className="text-xs text-slate-500">
          Student classification based on overall average marks across examinations
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PERFORMANCE_CATEGORIES.map((cat) => {
            const count = overview.categoryCounts[cat.key] || 0;
            const share =
              overview.totalStudents > 0
                ? Math.round((count / overview.totalStudents) * 1000) / 10
                : 0;
            return (
              <div
                key={cat.key}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <CategoryBadge category={cat.key} />
                  <span className="whitespace-nowrap text-[11px] text-slate-500">
                    {cat.range}
                  </span>
                </div>
                <p className="tabular-nums mt-3 text-2xl font-bold text-slate-900">
                  {count}{' '}
                  <span className="text-xs font-medium text-slate-500">
                    students ({share}%)
                  </span>
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Subject-wise & Examination-wise Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <BookOpen className="h-4.5 w-4.5 text-indigo-600" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Subject-Wise Performance
              </h2>
              <p className="text-xs text-slate-500">
                Average, highest, and lowest percentages per subject
              </p>
            </div>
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
                  formatter={(value, name) => [`${value}%`, name]}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Average" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Highest" fill="#059669" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Lowest" fill="#e11d48" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <FileSpreadsheet className="h-4.5 w-4.5 text-indigo-600" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Examination-Wise Performance
              </h2>
              <p className="text-xs text-slate-500">
                Comparison across scheduled examinations
              </p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={examChartData}
                margin={{ top: 10, right: 16, left: -12, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="name"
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
                  formatter={(value, name) => [`${value}%`, name]}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Average" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Highest" fill="#059669" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Lowest" fill="#e11d48" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Subject-wise Detailed Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Subject-Wise Marks &amp; Category Breakdown
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                <th className="px-5 py-3.5">Subject</th>
                <th className="px-5 py-3.5">Average %</th>
                <th className="px-5 py-3.5">Highest Score</th>
                <th className="px-5 py-3.5">Lowest Score</th>
                <th className="px-5 py-3.5 text-center">Excellent</th>
                <th className="px-5 py-3.5 text-center">Good</th>
                <th className="px-5 py-3.5 text-center">Average</th>
                <th className="px-5 py-3.5 text-center">Needs Imp.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {subjectPerformance.map((sub) => (
                <tr key={sub.subject_id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">
                      {sub.subject_name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {sub.subject_code} • {sub.totalRecords} entries
                    </p>
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-5 py-3.5 font-semibold text-indigo-700">
                    {sub.averageMarksPct}%
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    {sub.highestScore ? (
                      <div>
                        <p className="tabular-nums font-semibold text-emerald-700">
                          {sub.highestScore.marks_obtained}/
                          {sub.highestScore.max_marks} (
                          {sub.highestScore.percentage}%)
                        </p>
                        <p className="text-slate-500">
                          {sub.highestScore.studentName}
                        </p>
                      </div>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    {sub.lowestScore ? (
                      <div>
                        <p className="tabular-nums font-semibold text-rose-700">
                          {sub.lowestScore.marks_obtained}/
                          {sub.lowestScore.max_marks} (
                          {sub.lowestScore.percentage}%)
                        </p>
                        <p className="text-slate-500">
                          {sub.lowestScore.studentName}
                        </p>
                      </div>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="tabular-nums px-5 py-3.5 text-center font-medium text-emerald-700">
                    {sub.categoryCounts.Excellent}
                  </td>
                  <td className="tabular-nums px-5 py-3.5 text-center font-medium text-indigo-700">
                    {sub.categoryCounts.Good}
                  </td>
                  <td className="tabular-nums px-5 py-3.5 text-center font-medium text-amber-700">
                    {sub.categoryCounts.Average}
                  </td>
                  <td className="tabular-nums px-5 py-3.5 text-center font-medium text-rose-700">
                    {sub.categoryCounts['Needs Improvement']}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Examination-wise Detailed Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Examination-Wise Summary
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                <th className="px-5 py-3.5">Examination</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Average %</th>
                <th className="px-5 py-3.5">Highest Mark</th>
                <th className="px-5 py-3.5">Lowest Mark</th>
                <th className="px-5 py-3.5 text-center">Records</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {examPerformance.map((exam) => (
                <tr key={exam.exam_id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">
                    {exam.exam_name}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-600">
                    {exam.exam_date
                      ? new Date(exam.exam_date).toLocaleDateString()
                      : '—'}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-5 py-3.5 font-semibold text-indigo-700">
                    {exam.averageMarksPct}%
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    {exam.highestScore ? (
                      <div>
                        <p className="tabular-nums font-semibold text-emerald-700">
                          {exam.highestScore.marks_obtained}/
                          {exam.highestScore.max_marks} (
                          {exam.highestScore.percentage}%)
                        </p>
                        <p className="text-slate-500">
                          {exam.highestScore.studentName} •{' '}
                          {exam.highestScore.subjectCode}
                        </p>
                      </div>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    {exam.lowestScore ? (
                      <div>
                        <p className="tabular-nums font-semibold text-rose-700">
                          {exam.lowestScore.marks_obtained}/
                          {exam.lowestScore.max_marks} (
                          {exam.lowestScore.percentage}%)
                        </p>
                        <p className="text-slate-500">
                          {exam.lowestScore.studentName} •{' '}
                          {exam.lowestScore.subjectCode}
                        </p>
                      </div>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="tabular-nums px-5 py-3.5 text-center text-slate-700">
                    {exam.totalRecords}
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
