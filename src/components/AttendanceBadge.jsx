import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { ATTENDANCE_THRESHOLD } from '../utils/analytics';

export default function AttendanceBadge({ percentage, showStatusLabel = false }) {
  if (percentage === null || percentage === undefined) {
    return (
      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
        No Data
      </span>
    );
  }

  const isLow = percentage < ATTENDANCE_THRESHOLD;

  return (
    <span
      className={`tabular-nums inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        isLow
          ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20'
          : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20'
      }`}
    >
      {isLow ? (
        <AlertTriangle className="h-3 w-3 shrink-0" />
      ) : (
        <CheckCircle2 className="h-3 w-3 shrink-0" />
      )}
      <span>{percentage}%</span>
      {showStatusLabel && (
        <span className="font-medium">
          {isLow ? '• Below 75%' : '• Eligible'}
        </span>
      )}
    </span>
  );
}
