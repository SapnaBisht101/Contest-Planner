import { useState } from 'react';
import { BellRing, Smartphone } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useToast } from '../common/Toast.jsx';
import { REMINDER_PREFERENCES } from '../../utils/reminderUtils.js';

const PREP_OPTIONS = [
  { value: 60, label: '1 hour' },
  { value: 120, label: '2 hours' },
  { value: 180, label: '3 hours' },
  { value: 240, label: '4 hours' },
  { value: 360, label: '6 hours' },
];

export default function NotificationSettings() {
  const { profile, updateProfile } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({
    default_reminder_time: profile.default_reminder_time,
    default_reminder_policy: profile.default_reminder_policy,
    min_prep_minutes: profile.min_prep_minutes,
  });
  const [saving, setSaving] = useState(false);

  async function save(e) {
    e.preventDefault();
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(form.default_reminder_time)) {
      toast.error('Enter a valid reminder time.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ ...form, min_prep_minutes: Number(form.min_prep_minutes) });
      toast.success('Saved reminder defaults. They apply to contests you add or edit from now on.');
    } catch (err) {
      toast.error(err.message || 'Could not save your settings.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="card p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex gap-3">
            <BellRing size={20} className="mt-0.5 text-muted" aria-hidden="true" />
            <div>
              <h2 className="font-semibold">Push notifications</h2>
              <p className="mt-1 text-sm text-muted">Reminders that reach your phone or desktop even when CodeSync is closed. Turning this on arrives with the Firebase setup in Phase 4.</p>
            </div>
          </div>
          <button type="button" role="switch" aria-checked="false" aria-label="Push notifications" disabled className="relative h-6 w-11 shrink-0 cursor-not-allowed rounded-full bg-line opacity-60">
            <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-ink" />
          </button>
        </div>
      </section>

      <form onSubmit={save} className="card space-y-5 p-5">
        <h2 className="font-semibold">Reminder defaults</h2>
        <div>
          <label htmlFor="reminder_time" className="label">Default reminder time</label>
          <input id="reminder_time" type="time" className="input max-w-[10rem]" value={form.default_reminder_time} onChange={(e) => setForm({ ...form, default_reminder_time: e.target.value })} />
          <p className="field-hint">Used for “morning” reminders. Default is 8:00 AM.</p>
        </div>
        <div>
          <label htmlFor="policy" className="label">Default reminder policy</label>
          <select id="policy" className="input max-w-xs" value={form.default_reminder_policy} onChange={(e) => setForm({ ...form, default_reminder_policy: e.target.value })}>
            {REMINDER_PREFERENCES.filter((o) => o.value !== 'custom').map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="prep" className="label">Minimum preparation time</label>
          <select id="prep" className="input max-w-[10rem]" value={form.min_prep_minutes} onChange={(e) => setForm({ ...form, min_prep_minutes: e.target.value })}>
            {PREP_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <p className="field-hint">With Smart reminders, if the contest starts sooner than this after your reminder time, you are reminded the morning before.</p>
        </div>
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save defaults'}</button>
      </form>

      <section className="card p-5">
        <h2 className="font-semibold">Your devices</h2>
        <div className="mt-4 flex items-center gap-3 rounded-lg border border-dashed border-line p-4 text-sm text-muted">
          <Smartphone size={20} aria-hidden="true" />
          No devices registered yet. Devices appear here once you turn on push notifications.
        </div>
      </section>
    </div>
  );
}
