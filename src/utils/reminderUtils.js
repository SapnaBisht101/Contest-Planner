// PHASE 1 PREVIEW ONLY.
// The production calculator lives in the backend (supabase/functions/_shared/reminder.ts, Phase 3),
// which is the source of truth and handles IANA timezones. This browser version uses the device's
// local timezone so the form can show a live preview while the app runs on mock data. In Phase 3 the
// preview will call the backend instead of using this file.
import { formatTime, relativeDayLabel } from './dateUtils.js';

export const REMINDER_PREFERENCES = [
  { value: 'smart', label: 'Smart (recommended)', hint: 'Morning of the contest, or the morning before if the contest starts too early.' },
  { value: 'morning_of', label: 'Morning of contest day', hint: 'At your default reminder time on the contest date.' },
  { value: 'morning_before', label: 'Morning before', hint: 'At your default reminder time the day before.' },
  { value: 'custom', label: 'Custom date and time', hint: 'Pick the exact moment.' },
];

export const DEFAULT_REMINDER_TIME = '08:00';
export const DEFAULT_MIN_PREP_MINUTES = 180;

function atTime(date, hhmm, dayOffset = 0) {
  const [h, m] = hhmm.split(':').map(Number);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + dayOffset, h, m, 0, 0);
}

/**
 * Returns { reminders: [{ type, at: Date }], warnings: string[] }.
 * Never returns a reminder in the past or at/after the contest start.
 */
export function calculateReminders({
  contestAt,
  preference = 'smart',
  customAt = null,
  oneHourBefore = false,
  now = new Date(),
  reminderTime = DEFAULT_REMINDER_TIME,
  minPrepMinutes = DEFAULT_MIN_PREP_MINUTES,
}) {
  const reminders = [];
  const warnings = [];
  const oneHourMark = new Date(contestAt.getTime() - 60 * 60 * 1000);

  let primary;
  if (preference === 'custom') {
    primary = customAt;
  } else if (preference === 'morning_before') {
    primary = atTime(contestAt, reminderTime, -1);
  } else if (preference === 'morning_of') {
    primary = atTime(contestAt, reminderTime, 0);
  } else {
    const sameDay = atTime(contestAt, reminderTime, 0);
    const prepMinutes = (contestAt - sameDay) / 60000;
    primary = prepMinutes >= minPrepMinutes ? sameDay : atTime(contestAt, reminderTime, -1);
  }

  if (primary && primary > now && primary < contestAt) {
    reminders.push({ type: preference === 'custom' ? 'custom' : 'primary', at: primary });
  } else if (contestAt > now) {
    // The chosen reminder time already passed, so use the next sensible one.
    if (oneHourMark > now) {
      reminders.push({ type: 'fallback', at: oneHourMark });
      warnings.push('Your reminder time has already passed, so we set a reminder 1 hour before the contest. Choose a custom time if you want a different one.');
    } else {
      warnings.push('This contest starts too soon for a reminder. Choose a custom time that is still in the future.');
    }
  }

  if (oneHourBefore && oneHourMark > now && !reminders.some((r) => r.at.getTime() === oneHourMark.getTime())) {
    reminders.push({ type: 'one_hour_before', at: oneHourMark });
  }

  reminders.sort((a, b) => a.at - b.at);
  return { reminders, warnings };
}

/** Describes the next upcoming reminder of a stored contest for display. */
export function describeReminder(contest, now = new Date()) {
  const start = new Date(contest.contest_date);
  if (start <= now) return { label: 'Contest ended', tone: 'muted' };
  const next = (contest.reminders || [])
    .map((r) => new Date(r.reminder_time))
    .filter((t) => t > now)
    .sort((a, b) => a - b)[0];
  if (!next) return { label: 'No reminder scheduled', tone: 'warning' };
  return { label: `Reminder ${relativeDayLabel(next, now)}, ${formatTime(next)}`, tone: 'success' };
}
