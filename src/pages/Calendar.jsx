import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useContests } from '../hooks/useContests.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import ErrorBanner from '../components/common/ErrorBanner.jsx';
import ContestCard from '../components/contests/ContestCard.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import { useToast } from '../components/common/Toast.jsx';
import { formatMonth, isSameDay, startOfDay } from '../utils/dateUtils.js';
import { platformStyle } from '../utils/platforms.js';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function buildGrid(month) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7; // week starts on Monday
  return Array.from({ length: 42 }, (_, i) => new Date(month.getFullYear(), month.getMonth(), 1 - offset + i));
}

export default function Calendar() {
  const { contests, error, reload, removeContest } = useContests();
  const toast = useToast();
  const today = startOfDay(new Date());
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(today);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const grid = useMemo(() => buildGrid(month), [month]);
  const byDay = useMemo(() => {
    const map = new Map();
    for (const c of contests) {
      const key = startOfDay(new Date(c.contest_date)).getTime();
      map.set(key, [...(map.get(key) || []), c]);
    }
    return map;
  }, [contests]);

  const shift = (n) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  const selectedContests = byDay.get(selected.getTime()) || [];

  async function confirmDelete() {
    setDeleting(true);
    try {
      await removeContest(toDelete.id);
      toast.success(`Deleted “${toDelete.contest_name}”.`);
      setToDelete(null);
    } catch (e) {
      toast.error(e.message || 'Could not delete the contest.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <PageHeader title="Calendar" description="See every contest on its day." actions={<Link to="/contests/new" className="btn-primary"><Plus size={16} aria-hidden="true" />Add contest</Link>} />
      <ErrorBanner message={error} onRetry={reload} />

      <div className="card p-3 md:p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold" aria-live="polite">{formatMonth(month)}</h2>
          <div className="flex items-center gap-1">
            <button type="button" className="btn-ghost px-3 py-1.5" onClick={() => { setMonth(new Date(today.getFullYear(), today.getMonth(), 1)); setSelected(today); }}>Today</button>
            <button type="button" className="icon-btn" onClick={() => shift(-1)} aria-label="Previous month"><ChevronLeft size={18} aria-hidden="true" /></button>
            <button type="button" className="icon-btn" onClick={() => shift(1)} aria-label="Next month"><ChevronRight size={18} aria-hidden="true" /></button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-line bg-line">
          {WEEKDAYS.map((d) => <div key={d} className="bg-raised py-2 text-center text-xs font-medium text-muted">{d}</div>)}
          {grid.map((day) => {
            const items = byDay.get(day.getTime()) || [];
            const inMonth = day.getMonth() === month.getMonth();
            const isToday = isSameDay(day, today);
            const isSelected = isSameDay(day, selected);
            return (
              <button
                key={day.getTime()}
                type="button"
                onClick={() => setSelected(day)}
                aria-pressed={isSelected}
                aria-label={`${day.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}, ${items.length} ${items.length === 1 ? 'contest' : 'contests'}`}
                className={`flex min-h-[4.5rem] flex-col items-stretch gap-1 bg-card p-1.5 text-left transition-colors hover:bg-raised md:min-h-[6rem] ${inMonth ? '' : 'opacity-40'} ${isSelected ? 'outline outline-2 -outline-offset-2 outline-accent' : ''}`}
              >
                <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${isToday ? 'bg-accent text-white' : ''}`}>{day.getDate()}</span>
                <span className="flex flex-col gap-0.5 overflow-hidden">
                  {items.slice(0, 2).map((c) => {
                    const p = platformStyle(c.platform);
                    return (
                      <span key={c.id} className="truncate rounded px-1 py-0.5 text-[11px] font-medium leading-tight" style={{ backgroundColor: p.bg, color: p.text }}>
                        <span className="font-mono">{p.short}</span><span className="hidden md:inline"> {c.contest_name}</span>
                      </span>
                    );
                  })}
                  {items.length > 2 && <span className="px-1 text-[11px] text-muted">+{items.length - 2} more</span>}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <section aria-labelledby="day-heading" className="mt-6">
        <h2 id="day-heading" className="mb-3 text-lg font-semibold">
          {selected.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
        </h2>
        {selectedContests.length === 0 ? (
          <p className="text-sm text-muted">No contests on this day. <Link to="/contests/new" className="underline underline-offset-2">Add one</Link>.</p>
        ) : (
          <div className="space-y-3">{selectedContests.map((c) => <ContestCard key={c.id} contest={c} onDelete={setToDelete} />)}</div>
        )}
      </section>

      {toDelete && (
        <ConfirmDialog
          title="Delete this contest?"
          message={`“${toDelete.contest_name}” and its reminders will be removed. This cannot be undone.`}
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </>
  );
}
