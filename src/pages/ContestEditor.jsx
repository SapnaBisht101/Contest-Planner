import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { useContests } from '../hooks/useContests.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import ContestForm from '../components/contests/ContestForm.jsx';
import ErrorBanner from '../components/common/ErrorBanner.jsx';
import { useToast } from '../components/common/Toast.jsx';

export default function ContestEditor() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const { profile } = useAuth();
  const { contests, loading, error, reload, addContest, editContest } = useContests();

  const contest = editing ? contests.find((c) => c.id === id) : null;

  async function handleSave(input) {
    const { warnings } = editing ? await editContest(id, input) : await addContest(input);
    toast.success(editing ? 'Saved your changes.' : `Added “${input.contest_name}”.`);
    if (warnings.length) toast.error(warnings[0]);
    navigate('/contests');
  }

  if (loading) return <p className="text-sm text-muted">Loading…</p>;
  if (error) return <ErrorBanner message={error} onRetry={reload} />;
  if (editing && !contest) {
    return <ErrorBanner message="That contest does not exist or was deleted. Go back to Contests and pick another." />;
  }

  return (
    <>
      <PageHeader title={editing ? 'Edit contest' : 'Add contest'} description="Enter the details once. CodeSync schedules the reminder for you." />
      <div className="max-w-2xl">
        <ContestForm
          key={contest?.id ?? 'new'}
          contest={contest}
          existing={contests}
          profile={profile}
          onSave={handleSave}
          submitLabel={editing ? 'Save changes' : 'Add contest'}
        />
      </div>
    </>
  );
}
