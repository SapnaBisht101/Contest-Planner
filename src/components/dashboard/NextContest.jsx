import { Link } from 'react-router-dom';
import { ExternalLink, Pencil } from 'lucide-react';
import PlatformBadge from '../common/PlatformBadge.jsx';
import useNow from '../../hooks/useNow.js';
import { countdownParts, formatDate, formatTime, relativeDayLabel } from '../../utils/dateUtils.js';
import { platformStyle } from '../../utils/platforms.js';

function Unit({ value, label }) {
  return (
    <div className="min-w-[4.25rem] rounded-lg border border-line bg-raised px-3 py-2 text-center">
      <p className="font-mono text-3xl font-semibold tabular-nums md:text-4xl">{String(value).padStart(2, '0')}</p>
      <p className="mt-0.5 text-xs text-muted">{label}</p>
    </div>
  );
}

export default function NextContest({ contest }) {
  const now = useNow(1000);
  const start = new Date(contest.contest_date);
  const p = countdownParts(start, now);

  return (
    <section aria-label="Next contest" className="card border-t-4 p-5 md:p-6" style={{ borderTopColor: platformStyle(contest.platform).dot }}>
      <div className="flex flex-wrap items-center gap-3">
        <PlatformBadge platform={contest.platform} />
        <span className="text-sm text-muted">Next contest · {relativeDayLabel(start, now)}</span>
      </div>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl">{contest.contest_name}</h2>
      <p className="mt-1 text-sm text-muted">{formatDate(start)} at {formatTime(start)}</p>

      <div role="timer" aria-label={`Starts in ${p.days} days, ${p.hours} hours, ${p.minutes} minutes`} className="mt-5 flex flex-wrap gap-2 md:gap-3">
        <Unit value={p.days} label="days" />
        <Unit value={p.hours} label="hours" />
        <Unit value={p.minutes} label="min" />
        <Unit value={p.seconds} label="sec" />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {contest.contest_url && (
          <a href={contest.contest_url} target="_blank" rel="noopener noreferrer" className="btn-primary">
            <ExternalLink size={16} aria-hidden="true" />Open contest page
          </a>
        )}
        <Link to={`/contests/${contest.id}/edit`} className="btn-ghost"><Pencil size={16} aria-hidden="true" />Edit</Link>
      </div>
    </section>
  );
}
