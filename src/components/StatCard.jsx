const TONE_MAP = {
  indigo: {
    iconBg: 'bg-indigo-50 text-indigo-600',
    ring: 'border-slate-200',
  },
  emerald: {
    iconBg: 'bg-emerald-50 text-emerald-600',
    ring: 'border-slate-200',
  },
  amber: {
    iconBg: 'bg-amber-50 text-amber-600',
    ring: 'border-slate-200',
  },
  rose: {
    iconBg: 'bg-rose-50 text-rose-600',
    ring: 'border-rose-200',
  },
  slate: {
    iconBg: 'bg-slate-100 text-slate-600',
    ring: 'border-slate-200',
  },
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'indigo',
}) {
  const styles = TONE_MAP[tone] || TONE_MAP.indigo;

  return (
    <div
      className={`rounded-2xl border bg-white p-5 shadow-2xs transition hover:shadow-xs ${styles.ring}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
            {title}
          </p>
          <p className="tabular-nums mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${styles.iconBg}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {subtitle && (
        <p className="mt-3 text-xs text-slate-500">{subtitle}</p>
      )}
    </div>
  );
}
