import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import NotificationSettings from '../components/notifications/NotificationSettings.jsx';
import { useToast } from '../components/common/Toast.jsx';

const TABS = [
  { value: 'profile', label: 'Profile' },
  { value: 'notifications', label: 'Notifications' },
];

function timezones(current) {
  const list = typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : ['Asia/Kolkata', 'UTC'];
  return list.includes(current) ? list : [current, ...list];
}

function ProfileSettings() {
  const { user, profile, updateProfile, changePassword, signOut } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [name, setName] = useState(profile.full_name);
  const [tz, setTz] = useState(profile.timezone);
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState({ next: '', confirm: '' });
  const [pwError, setPwError] = useState(null);
  const [pwBusy, setPwBusy] = useState(false);

  async function saveProfile(e) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Enter your name.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ full_name: name.trim(), timezone: tz });
      toast.success('Saved your profile.');
    } catch (err) {
      toast.error(err.message || 'Could not save your profile.');
    } finally {
      setSaving(false);
    }
  }

  async function savePassword(e) {
    e.preventDefault();
    setPwError(null);
    if (pw.next !== pw.confirm) {
      setPwError('The passwords do not match.');
      return;
    }
    setPwBusy(true);
    try {
      await changePassword({ password: pw.next });
      setPw({ next: '', confirm: '' });
      toast.success('Password changed.');
    } catch (err) {
      setPwError(err.message);
    } finally {
      setPwBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={saveProfile} className="card space-y-5 p-5">
        <h2 className="font-semibold">Profile</h2>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" className="input" value={user.email} readOnly aria-readonly="true" />
        </div>
        <div>
          <label htmlFor="name" className="label">Name</label>
          <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </div>
        <div>
          <label htmlFor="tz" className="label">Timezone</label>
          <select id="tz" className="input" value={tz} onChange={(e) => setTz(e.target.value)}>
            {timezones(tz).map((z) => <option key={z} value={z}>{z}</option>)}
          </select>
          <p className="field-hint">Reminders are sent at your reminder time in this timezone.</p>
        </div>
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button>
      </form>

      <form onSubmit={savePassword} className="card space-y-5 p-5" noValidate>
        <h2 className="font-semibold">Change password</h2>
        <div>
          <label htmlFor="pw-new" className="label">New password</label>
          <input id="pw-new" type="password" autoComplete="new-password" className="input" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} aria-invalid={pwError ? 'true' : undefined} aria-describedby={pwError ? 'pw-error' : undefined} />
        </div>
        <div>
          <label htmlFor="pw-confirm" className="label">Confirm new password</label>
          <input id="pw-confirm" type="password" autoComplete="new-password" className="input" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
          {pwError && <p id="pw-error" role="alert" className="field-error">{pwError}</p>}
        </div>
        <button type="submit" className="btn-primary" disabled={pwBusy}>{pwBusy ? 'Changing…' : 'Change password'}</button>
      </form>

      <section className="card flex items-center justify-between gap-4 p-5">
        <div>
          <h2 className="font-semibold">Log out</h2>
          <p className="text-sm text-muted">End your session on this device.</p>
        </div>
        <button type="button" className="btn-danger" onClick={async () => { await signOut(); navigate('/login'); }}>
          <LogOut size={16} aria-hidden="true" />Log out
        </button>
      </section>
    </div>
  );
}

export default function Settings() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.value === params.get('tab')) ? params.get('tab') : 'profile';

  return (
    <>
      <PageHeader title="Settings" />
      <div className="max-w-2xl">
        <div role="tablist" aria-label="Settings sections" className="mb-5 flex gap-1 rounded-lg border border-line bg-raised p-1">
          {TABS.map((t) => (
            <button key={t.value} role="tab" type="button" aria-selected={tab === t.value} onClick={() => setParams({ tab: t.value })}
              className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${tab === t.value ? 'bg-card text-ink' : 'text-muted hover:text-ink'}`}>
              {t.label}
            </button>
          ))}
        </div>
        {tab === 'profile' ? <ProfileSettings /> : <NotificationSettings />}
      </div>
    </>
  );
}
