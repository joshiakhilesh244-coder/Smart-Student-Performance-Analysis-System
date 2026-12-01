import { AlertCircle, RefreshCw, ShieldAlert, Wrench } from 'lucide-react';

export function LoadingState({ message = 'Loading academic records from Supabase...' }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-sm text-indigo-800">
        <RefreshCw className="h-4 w-4 animate-spin text-indigo-600" />
        <span>{message}</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="h-3 w-24 rounded bg-slate-200" />
            <div className="mt-4 h-8 w-20 rounded bg-slate-200" />
            <div className="mt-4 h-3 w-36 rounded bg-slate-100" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {[1, 2].map((item) => (
          <div
            key={item}
            className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
          >
            <div className="h-4 w-40 rounded bg-slate-200" />
            <div className="mt-6 h-56 rounded-xl bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  if (!error) return null;

  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-rose-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          {error.isConfigError ? (
            <Wrench className="h-5 w-5" />
          ) : error.isPermissionError ? (
            <ShieldAlert className="h-5 w-5" />
          ) : (
            <AlertCircle className="h-5 w-5" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold text-slate-900">
            {error.isConfigError
              ? 'Supabase Credentials Required'
              : error.isPermissionError
                ? 'Supabase Read Permission (RLS Policy) Needed'
                : 'Unable to Load Database Records'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{error.message}</p>

          {error.isConfigError && (
            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-xs text-slate-700">
              <p className="font-semibold text-slate-900">Quick Setup Steps:</p>
              <ol className="mt-2 list-inside list-decimal space-y-1.5">
                <li>
                  Ensure <code className="rounded bg-slate-200 px-1.5 py-0.5">.env</code> exists in the project root (copy from <code className="rounded bg-slate-200 px-1.5 py-0.5">.env.example</code> if needed).
                </li>
                <li>
                  Set <code className="rounded bg-slate-200 px-1.5 py-0.5">VITE_SUPABASE_URL</code> and replace any placeholder in{' '}
                  <code className="rounded bg-slate-200 px-1.5 py-0.5">VITE_SUPABASE_ANON_KEY</code> with your Supabase publishable/anon key (Project Settings &rarr; API).
                </li>
                <li>Never place your <code className="rounded bg-slate-200 px-1.5 py-0.5">service_role</code> or secret key in <code className="rounded bg-slate-200 px-1.5 py-0.5">.env</code>.</li>
                <li>Restart the Vite dev server and click Retry below.</li>
              </ol>
            </div>
          )}

          {error.isPermissionError && (
            <div className="mt-4 rounded-xl bg-amber-50 p-4 text-xs text-amber-900">
              <p className="font-semibold">
                Database read permissions (PostgreSQL GRANT / RLS policy) are blocking the public anon role.
              </p>
              <p className="mt-1">
                In your Supabase Dashboard &rarr; SQL Editor, grant read-only{' '}
                <code className="rounded bg-amber-100 px-1 py-0.5">SELECT</code> access (and add <code className="rounded bg-amber-100 px-1 py-0.5">SELECT</code> RLS policies if RLS is enabled) for{' '}
                <code className="rounded bg-amber-100 px-1 py-0.5">anon</code> on{' '}
                <code className="rounded bg-amber-100 px-1 py-0.5">students</code>,{' '}
                <code className="rounded bg-amber-100 px-1 py-0.5">subjects</code>,{' '}
                <code className="rounded bg-amber-100 px-1 py-0.5">examinations</code>,{' '}
                <code className="rounded bg-amber-100 px-1 py-0.5">marks</code>, and{' '}
                <code className="rounded bg-amber-100 px-1 py-0.5">attendance</code>.
              </p>
            </div>
          )}

          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry Connection</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function RlsEmptyBanner() {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
      <div className="flex items-start gap-3">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div>
          <p className="font-semibold">
            Connected to Supabase, but all 5 tables returned 0 rows.
          </p>
          <p className="mt-1 text-xs leading-relaxed text-amber-800">
            If your database already contains records (80 students, 5 subjects, 2 examinations, 800 marks, 400 attendance), Row-Level Security (RLS) may be enabled without a <code className="rounded bg-amber-100 px-1 py-0.5">SELECT</code> policy for the <code className="rounded bg-amber-100 px-1 py-0.5">anon</code> role. See the README for the read-only RLS policies needed.
          </p>
        </div>
      </div>
    </div>
  );
}
