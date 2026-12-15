import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PLATFORM_NAMES } from '../../utils/platforms.js';
import { REMINDER_PREFERENCES, calculateReminders } from '../../utils/reminderUtils.js';
import { validateContest, NAME_MAX } from '../../utils/validation.js';
import { combineLocal, toDateInput, toTimeInput } from '../../utils/dateUtils.js';
import ReminderPreview from '../reminders/ReminderPreview.jsx';
import ErrorBanner from '../common/ErrorBanner.jsx';

function emptyValues(profile) {
  return {
    contest_name: '',
    platform: '',
    date: '',
    time: '',
    contest_url: '',
    reminder_preference: profile.default_reminder_policy || 'smart',
    custom_date: '',
    custom_time: profile.default_reminder_time || '08:00',
    one_hour_before: false,
  };
}

function fromContest(c) {
  const when = new Date(c.contest_date);
  const custom = c.custom_reminder_at ? new Date(c.custom_reminder_at) : null;
  return {
    contest_name: c.contest_name,
    platform: c.platform,
    date: toDateInput(when),
    time: toTimeInput(when),
    contest_url: c.contest_url || '',
    reminder_preference: c.reminder_preference,
    custom_date: custom ? toDateInput(custom) : '',
    custom_time: custom ? toTimeInput(custom) : '08:00',
    one_hour_before: c.one_hour_before,
  };
}

function Field({ id, label, error, hint, optional, children }) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}{optional && <span className="ml-1 font-normal text-muted">(optional)</span>}
      </label>
      {children({ id, 'aria-invalid': error ? 'true' : undefined, 'aria-describedby': describedBy })}
      {error ? <p id={`${id}-error`} className="field-error">{error}</p> : hint ? <p id={`${id}-hint`} className="field-hint">{hint}</p> : null}
    </div>
  );
}

export default function ContestForm({ contest, existing, profile, onSave, submitLabel }) {
  const [values, setValues] = useState(() => (contest ? fromContest(contest) : emptyValues(profile)));
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);
  const formRef = useRef(null);

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const check = useMemo(
    () => validateContest(values, { existing, editingId: contest?.id ?? null, originalISO: contest?.contest_date ?? null }),
    [values, existing, contest],
  );
  const errors = submitted ? check.errors : {};

  const preview = useMemo(() => {
    const when = combineLocal(values.date, values.time);
    if (!when || when <= new Date()) return null;
    const customAt = values.reminder_preference === 'custom' ? combineLocal(values.custom_date, values.custom_time) : null;
    if (values.reminder_preference === 'custom' && !customAt) return null;
    return calculateReminders({
      contestAt: when,
      preference: values.reminder_preference,
      customAt,
      oneHourBefore: values.one_hour_before,
      reminderTime: profile.default_reminder_time,
      minPrepMinutes: profile.min_prep_minutes,
    });
  }, [values, profile]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    setFormError(null);
    if (!check.valid) {
      setTimeout(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus(), 0);
      return;
    }
    setSaving(true);
    try {
      await onSave({
        contest_name: values.contest_name.trim(),
        platform: values.platform,
        contest_date: check.when,
        contest_url: values.contest_url.trim() || null,
        reminder_preference: values.reminder_preference,
        custom_reminder_at: check.customAt,
        one_hour_before: values.one_hour_before,
      });
    } catch (err) {
      setFormError(err.message || 'Could not save the contest. Try again.');
      setSaving(false);
    }
  }

  const today = toDateInput(new Date());

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="card space-y-5 p-5 md:p-6">
      <ErrorBanner message={formError} />

      <Field id="contest_name" label="Contest name" error={errors.contest_name}>
        {(p) => <input {...p} className="input" value={values.contest_name} onChange={set('contest_name')} maxLength={NAME_MAX + 20} placeholder="Codeforces Round 1010 (Div. 2)" autoComplete="off" />}
      </Field>

      <Field id="platform" label="Platform" error={errors.platform}>
        {(p) => (
          <select {...p} className="input" value={values.platform} onChange={set('platform')}>
            <option value="" disabled>Choose a platform</option>
            {PLATFORM_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        )}
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="date" label="Contest date" error={errors.date}>
          {(p) => <input {...p} type="date" className="input" value={values.date} min={contest ? undefined : today} onChange={set('date')} />}
        </Field>
        <Field id="time" label="Start time" error={errors.time} hint="In your local time.">
          {(p) => <input {...p} type="time" className="input" value={values.time} onChange={set('time')} />}
        </Field>
      </div>

      <Field id="contest_url" label="Contest link" optional error={errors.contest_url}>
        {(p) => <input {...p} type="url" inputMode="url" className="input" value={values.contest_url} onChange={set('contest_url')} placeholder="https://codeforces.com/contests/…" />}
      </Field>

      <fieldset>
        <legend className="label">Remind me</legend>
        <div className="grid gap-2">
          {REMINDER_PREFERENCES.map((o) => (
            <label key={o.value} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm ${values.reminder_preference === o.value ? 'border-accent bg-accent/10' : 'border-line hover:bg-raised'}`}>
              <input type="radio" name="reminder_preference" value={o.value} checked={values.reminder_preference === o.value} onChange={set('reminder_preference')} className="mt-1 accent-indigo-500" />
              <span>
                <span className="block font-medium">{o.label}</span>
                <span className="block text-muted">{o.hint}</span>
              </span>
            </label>
          ))}
        </div>

        {values.reminder_preference === 'custom' && (
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <Field id="custom_date" label="Reminder date" error={errors.custom_date}>
              {(p) => <input {...p} type="date" className="input" value={values.custom_date} min={today} onChange={set('custom_date')} />}
            </Field>
            <Field id="custom_time" label="Reminder time">
              {(p) => <input {...p} type="time" className="input" value={values.custom_time} onChange={set('custom_time')} />}
            </Field>
          </div>
        )}

        <label className="mt-3 flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" checked={values.one_hour_before} onChange={set('one_hour_before')} className="h-4 w-4 accent-indigo-500" />
          Also remind me 1 hour before the contest
        </label>
      </fieldset>

      <div className="rounded-lg border border-line bg-raised p-4">
        <p className="mb-2 text-sm font-medium">Your reminders</p>
        <ReminderPreview result={preview} />
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link to="/contests" className="btn-ghost">Cancel</Link>
        <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : submitLabel}</button>
      </div>
    </form>
  );
}
