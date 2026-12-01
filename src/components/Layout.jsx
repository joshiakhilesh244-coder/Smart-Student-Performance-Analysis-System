import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BarChart3,
  CalendarCheck,
  GraduationCap,
  RefreshCw,
  Menu,
  X,
  Database,
} from 'lucide-react';
import { useAcademicData } from '../context/AcademicDataContext';
import { isSupabaseConfigured } from '../lib/supabaseClient';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/students', label: 'Students', icon: Users, end: false },
  { to: '/performance', label: 'Performance', icon: BarChart3, end: true },
  { to: '/attendance', label: 'Attendance', icon: CalendarCheck, end: true },
];

function getPageTitle(pathname) {
  if (pathname === '/') return 'Executive Dashboard';
  if (pathname.startsWith('/students/')) return 'Student Profile & Report';
  if (pathname === '/students') return 'Students Directory';
  if (pathname === '/performance') return 'Academic Performance';
  if (pathname === '/attendance') return 'Attendance Monitor';
  return 'Dashboard';
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { loading, error, dataset, refresh } = useAcademicData();
  const location = useLocation();
  const pageTitle = getPageTitle(location.pathname);

  const isConnected = isSupabaseConfigured && !error && dataset;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight text-white">
              Student Analytics
            </p>
            <p className="truncate text-xs text-slate-400">
              College DBMS Portal
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main Navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-4">
        <div className="rounded-xl bg-slate-800/70 p-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
            <Database className="h-3.5 w-3.5 text-indigo-400" />
            <span>Supabase PostgreSQL</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                isConnected
                  ? 'bg-emerald-400'
                  : error
                    ? 'bg-rose-400'
                    : 'bg-amber-400'
              }`}
            />
            <span className="text-xs text-slate-400">
              {isConnected
                ? `${dataset.students.length} students synced`
                : error
                  ? 'Connection attention needed'
                  : 'Syncing records...'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw] shrink-0">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
                  {pageTitle}
                </h1>
                <p className="hidden text-xs text-slate-500 sm:block">
                  Smart Student Performance Analysis System
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {dataset?.fetchedAt && !loading && (
                <span className="hidden text-xs text-slate-500 md:inline">
                  Updated{' '}
                  {new Date(dataset.fetchedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              )}
              <button
                type="button"
                onClick={refresh}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
                />
                <span>{loading ? 'Syncing...' : 'Refresh'}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
