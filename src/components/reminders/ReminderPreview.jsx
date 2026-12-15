import { Bell, AlertTriangle } from 'lucide-react';
import { formatDate, formatTime } from '../../utils/dateUtils.js';

const TYPE_LABEL = {
  primary: 'Reminder',
  custom: 'Custom reminder',
  fallback: 'Closest reminder',
  one_hour_before: '1 hour before',
};

export default function ReminderPreview({ result }) {
  if (!result) {
    return <p className="field-hint">Pick a date and time to see when you will be reminded.</p>;
  }
  const { reminders, warnings } = result;
  return (
    <div aria-live="polite" className="space-y-2">
      {reminders.map((r) => (
        <p key={r.type} className="flex items-center gap-2 text-sm">
          <Bell size={15} className="text-success" aria-hidden="true" />
          <span className="text-muted">{TYPE_LABEL[r.type]}:</span>
          <span className="font-medium">{formatDate(r.at)}, {formatTime(r.at)}</span>
        </p>
      ))}
      {warnings.map((w) => (
        <p key={w} className="flex items-start gap-2 text-sm text-warning">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />{w}
        </p>
      ))}
    </div>
  );
}
