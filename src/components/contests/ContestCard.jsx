import { Link } from 'react-router-dom';
import { Bell, BellOff, CalendarClock, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import PlatformBadge from '../common/PlatformBadge.jsx';
import { platformStyle } from '../../utils/platforms.js';
import { formatCountdown, formatDate, formatTime } from '../../utils/dateUtils.js';
import { describeReminder } from '../../utils/reminderUtils.js';
import useNow from '../../hooks/useNow.js';

const TONES = { success: 'text-success', warning: 'text-warning', muted: 'text-muted' };

export default function ContestCard({ contest, onDelete }) {
  const now = useNow(30000);
  const start = new Date(contest.contest_date);
  const past = start <= now;
  const reminder = describeReminder(contest, now);
  const ReminderIcon = reminder.tone === 'success' ? Bell : BellOff;

  return (
    <article
      className={`card flex flex-col gap-3 border-l-4 p-4 sm:flex-row sm:items-center sm:gap-5 ${past ? 'opacity-70' : ''}`}
      style={{ borderLeftColor: platformStyle(contest.platform).dot }}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <PlatformBadge platform={contest.platform} />
          <span className={`inline-flex items-center gap-1.5 text-xs ${TONES[reminder.tone]}`}>
            <ReminderIcon size={14} aria-hidden="true" />{reminder.label}
          </span>
        </div>
        <h3 className="mt-2 truncate text-base font-semibold">{contest.contest_name}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
          <CalendarClock size={14} aria-hidden="true" />
          {formatDate(start)} at {formatTime(start)}
        </p>
      </div>

      <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
        <p className="font-mono text-lg font-semibold tabular-nums" aria-label={past ? 'Contest started' : `Starts in ${formatCountdown(start, now)}`}>
          {past ? 'Ended' : formatCountdown(start, now)}
        </p>
        <div className="flex items-center">
          {contest.contest_url && (
            <a href={contest.contest_url} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label={`Open ${contest.contest_name} page (new tab)`}>
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          )}
          <Link to={`/contests/${contest.id}/edit`} className="icon-btn" aria-label={`Edit ${contest.contest_name}`}>
            <Pencil size={16} aria-hidden="true" />
          </Link>
          <button type="button" className="icon-btn hover:text-red-300" onClick={() => onDelete(contest)} aria-label={`Delete ${contest.contest_name}`}>
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
