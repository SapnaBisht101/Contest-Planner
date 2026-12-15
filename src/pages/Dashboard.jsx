import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CalendarPlus, CalendarCheck, Plus } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.jsx';
import { useContests } from '../hooks/useContests.jsx';
import useNow from '../hooks/useNow.js';
import { isSameDay } from '../utils/dateUtils.js';
import PageHeader from '../components/common/PageHeader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ErrorBanner from '../components/common/ErrorBanner.jsx';
import NextContest from '../components/dashboard/NextContest.jsx';
import ContestCard from '../components/contests/ContestCard.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import { useToast } from '../components/common/Toast.jsx';

function Stat({ label, value }) {
  return (
    <div className="card px-4 py-3">
      <p className="font-mono text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

export default function Dashboard() {
  const { profile } = useAuth();
  const { contests, loading, error, reload, removeContest } = useContests();
  const toast = useToast();
  const now = useNow(60000);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const upcoming = contests.filter((c) => new Date(c.contest_date) > now);
  const today = upcoming.filter((c) => isSameDay(new Date(c.contest_date), now));
  const next = upcoming[0];
  const firstName = profile.full_name.split(' ')[0];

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
      <PageHeader
        title={firstName ? `Welcome back, ${firstName}` : 'Welcome back'}
        description="Here is what is coming up."
        actions={<Link to="/contests/new" className="btn-primary hidden md:inline-flex"><Plus size={16} aria-hidden="true" />Quick add</Link>}
      />
      <ErrorBanner message={error} onRetry={reload} />

      {loading ? (
        <p className="text-sm text-muted">Loading your contests…</p>
      ) : upcoming.length === 0 ? (
        <EmptyState
          icon={CalendarPlus}
          title="No upcoming contests"
          description="Add a contest with its date and time. CodeSync will remind you on the right morning."
          action={<Link to="/contests/new" className="btn-primary"><Plus size={16} aria-hidden="true" />Add your first contest</Link>}
        />
      ) : (
        <div className="space-y-6">
          <NextContest contest={next} />

          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            <Stat label="Upcoming contests" value={upcoming.length} />
            <Stat label="Happening today" value={today.length} />
            <Link to="/settings?tab=notifications" className="card col-span-2 flex items-center gap-3 px-4 py-3 transition-colors hover:bg-raised md:col-span-1">
              <Bell size={20} className={profile.notifications_enabled ? 'text-success' : 'text-warning'} aria-hidden="true" />
              <span>
                <span className="block text-sm font-medium">{profile.notifications_enabled ? 'Push notifications on' : 'Push notifications off'}</span>
                <span className="block text-sm text-muted">Notification settings</span>
              </span>
            </Link>
          </div>

          <section aria-labelledby="upcoming-heading">
            <div className="mb-3 flex items-center justify-between">
              <h2 id="upcoming-heading" className="text-lg font-semibold">Upcoming</h2>
              <Link to="/contests" className="text-sm font-medium text-indigo-300 underline underline-offset-2">View all contests</Link>
            </div>
            <div className="space-y-3">
              {upcoming.slice(0, 5).map((c) => <ContestCard key={c.id} contest={c} onDelete={setToDelete} />)}
            </div>
          </section>
        </div>
      )}

      {!loading && contests.length > 0 && upcoming.length === 0 && (
        <p className="mt-4 flex items-center gap-2 text-sm text-muted"><CalendarCheck size={16} aria-hidden="true" />Your past contests are in <Link to="/contests" className="underline underline-offset-2">All contests</Link>.</p>
      )}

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
