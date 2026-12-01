import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowUpRight, Users } from 'lucide-react';
import { useAcademicData } from '../context/AcademicDataContext';
import { PERFORMANCE_CATEGORIES } from '../utils/analytics';
import CategoryBadge from '../components/CategoryBadge';
import AttendanceBadge from '../components/AttendanceBadge';
import {
  ErrorState,
  LoadingState,
  RlsEmptyBanner,
} from '../components/StateFeedback';

export default function StudentsPage() {
  const { dataset, analytics, loading, error, refresh } = useAcademicData();
  const [searchQuery, setSearchQuery] = useState('');
  const [sectionFilter, setSectionFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('roll_asc');

  const filteredStudents = useMemo(() => {
    if (!analytics) return [];
    const q = searchQuery.trim().toLowerCase();

    const list = analytics.studentSummaries.filter((student) => {
      const matchesSearch =
        !q ||
        student.full_name?.toLowerCase().includes(q) ||
        student.roll_number?.toLowerCase().includes(q);

      const matchesSection =
        sectionFilter === 'ALL' || student.section === sectionFilter;

      const matchesCategory =
        categoryFilter === 'ALL' || student.category === categoryFilter;

      return matchesSearch && matchesSection && matchesCategory;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'marks_desc':
          return b.averageMarksPct - a.averageMarksPct;
        case 'marks_asc':
          return a.averageMarksPct - b.averageMarksPct;
        case 'att_asc':
          return a.attendancePct - b.attendancePct;
        case 'name_asc':
          return (a.full_name || '').localeCompare(b.full_name || '');
        case 'roll_asc':
        default:
          return (a.roll_number || '').localeCompare(b.roll_number || '', undefined, {
            numeric: true,
          });
      }
    });
  }, [analytics, searchQuery, sectionFilter, categoryFilter, sortBy]);

  if (loading && !analytics) {
    return <LoadingState message="Loading student directory..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={refresh} />;
  }

  if (!analytics) return null;

  return (
    <div className="space-y-6">
      {dataset?.isRlsLikelyBlocking && <RlsEmptyBanner />}

      {/* Search & Filter Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by student name or roll number..."
              aria-label="Search students by name or roll number"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              aria-label="Filter by section"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="ALL">All Sections</option>
              {analytics.sections.map((sec) => (
                <option key={sec} value={sec}>
                  Section {sec}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by performance category"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="ALL">All Categories</option>
              {PERFORMANCE_CATEGORIES.map((cat) => (
                <option key={cat.key} value={cat.key}>
                  {cat.label} ({cat.range})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort students"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="roll_asc">Roll No (A-Z)</option>
              <option value="name_asc">Name (A-Z)</option>
              <option value="marks_desc">Marks (High-Low)</option>
              <option value="marks_asc">Marks (Low-High)</option>
              <option value="att_asc">Attendance (Low-High)</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            Showing <strong className="text-slate-700">{filteredStudents.length}</strong> of{' '}
            <strong className="text-slate-700">{analytics.studentSummaries.length}</strong> students
          </span>
          {(searchQuery || sectionFilter !== 'ALL' || categoryFilter !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSectionFilter('ALL');
                setCategoryFilter('ALL');
              }}
              className="font-medium text-indigo-600 hover:text-indigo-700"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Students Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        {filteredStudents.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-700">
              No students matched your search or filter criteria.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try adjusting the name, roll number, section, or category filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                  <th className="px-3.5 py-3">Roll Number</th>
                  <th className="px-3.5 py-3">Student</th>
                  <th className="px-3.5 py-3">Sec</th>
                  <th className="px-3.5 py-3">Average Marks</th>
                  <th className="px-3.5 py-3">Category</th>
                  <th className="px-3.5 py-3">Attendance</th>
                  <th className="px-3.5 py-3 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((student) => (
                  <tr
                    key={student.student_id}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="tabular-nums whitespace-nowrap px-3.5 py-3 text-xs font-medium text-slate-800 sm:text-sm">
                      {student.roll_number}
                    </td>
                    <td className="max-w-[210px] px-3.5 py-3">
                      <Link
                        to={`/students/${student.student_id}`}
                        className="block truncate font-semibold text-slate-900 hover:text-indigo-600"
                      >
                        {student.full_name}
                      </Link>
                      <p className="truncate text-xs text-slate-500">
                        {student.email}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3">
                      <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {student.section}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3">
                      <span className="tabular-nums font-semibold text-slate-900">
                        {student.hasMarks ? `${student.averageMarksPct}%` : '—'}
                      </span>
                      {student.hasMarks && (
                        <span className="ml-1 text-xs text-slate-400">
                          ({student.totalMarksObtained}/{student.totalMaxMarks})
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3">
                      <CategoryBadge category={student.category} />
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3">
                      <AttendanceBadge
                        percentage={
                          student.hasAttendance ? student.attendancePct : null
                        }
                      />
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3 text-right">
                      <Link
                        to={`/students/${student.student_id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        <span>Details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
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
