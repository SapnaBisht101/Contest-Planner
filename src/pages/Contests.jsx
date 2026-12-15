import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ListChecks, Plus, SearchX } from 'lucide-react';
import { useContests } from '../hooks/useContests.jsx';
import useNow from '../hooks/useNow.js';
import { isSameDay } from '../utils/dateUtils.js';
import PageHeader from '../components/common/PageHeader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ErrorBanner from '../components/common/ErrorBanner.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import { useToast } from '../components/common/Toast.jsx';
import ContestCard from '../components/contests/ContestCard.jsx';
import ContestFilters from '../components/contests/ContestFilters.jsx';

export default function Contests() {
  const { contests, loading, error, reload, removeContest } = useContests();
  const toast = useToast();
  const now = useNow(60000);
  const [view, setView] = useState('upcoming');
  const [query, setQuery] = useState('');
  const [platform, setPlatform] = useState('all');
  const [sort, setSort] = useState('asc');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return contests
      .filter((c) => {
        const d = new Date(c.contest_date);
        if (view === 'upcoming' && d <= now) return false;
        if (view === 'today' && !isSameDay(d, now)) return false;
        if (view === 'past' && d > now) return false;
        if (platform !== 'all' && c.platform !== platform) return false;
        return !q || c.contest_name.toLowerCase().includes(q);
      })
      .sort((a, b) => (sort === 'asc' ? 1 : -1) * (new Date(a.contest_date) - new Date(b.contest_date)));
  }, [contests, view, query, platform, sort, now]);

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

  const filtering = query.trim() !== '' || platform !== 'all' || view !== 'all';

  return (
    <>
      <PageHeader
        title="Contests"
        description="Search, filter, and manage every contest you have added."
        actions={<Link to="/contests/new" className="btn-primary"><Plus size={16} aria-hidden="true" />Add contest</Link>}
      />
      <ErrorBanner message={error} onRetry={reload} />
      <ContestFilters view={view} onView={setView} query={query} onQuery={setQuery} platform={platform} onPlatform={setPlatform} sort={sort} onSort={setSort} />

      {loading ? (
        <p className="text-sm text-muted">Loading your contests…</p>
      ) : contests.length === 0 ? (
        <EmptyState icon={ListChecks} title="No contests yet" description="Add a contest from LeetCode, Codeforces, CodeChef, AtCoder, or anywhere else." action={<Link to="/contests/new" className="btn-primary"><Plus size={16} aria-hidden="true" />Add your first contest</Link>} />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No contests match"
          description={filtering ? 'Try a different view, platform, or search term.' : 'Nothing to show.'}
          action={<button type="button" className="btn-ghost" onClick={() => { setView('all'); setQuery(''); setPlatform('all'); }}>Clear filters</button>}
        />
      ) : (
        <>
          <p className="mb-3 text-sm text-muted" aria-live="polite">{visible.length} {visible.length === 1 ? 'contest' : 'contests'}</p>
          <div className="space-y-3">
            {visible.map((c) => <ContestCard key={c.id} contest={c} onDelete={setToDelete} />)}
          </div>
        </>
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
