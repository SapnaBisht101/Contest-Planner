import { combineLocal } from './dateUtils.js';
import { PLATFORM_NAMES } from './platforms.js';

export const NAME_MAX = 120;

/**
 * Validates the contest form values.
 * Returns { errors, valid, when, customAt } where `when` and `customAt` are Dates (or null).
 */
export function validateContest(values, { now = new Date(), existing = [], editingId = null, originalISO = null } = {}) {
  const errors = {};
  const name = (values.contest_name || '').trim();

  if (!name) errors.contest_name = 'Enter a contest name.';
  else if (name.length > NAME_MAX) errors.contest_name = `Keep the name under ${NAME_MAX} characters.`;

  if (!PLATFORM_NAMES.includes(values.platform)) errors.platform = 'Choose a platform.';

  let when = null;
  if (!values.date) errors.date = 'Pick the contest date.';
  if (!values.time) errors.time = 'Pick the start time.';
  if (values.date && values.time) {
    when = combineLocal(values.date, values.time);
    if (!when) {
      errors.date = 'That date or time is not valid. Check the day and the time.';
    } else {
      const unchanged = originalISO && new Date(originalISO).getTime() === when.getTime();
      if (when <= now && !unchanged) errors.date = 'This start time has already passed. Choose a future date and time.';
    }
  }

  const url = (values.contest_url || '').trim();
  if (url) {
    try {
      const u = new URL(url);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new Error('protocol');
    } catch {
      errors.contest_url = 'Enter a full link that starts with http:// or https://.';
    }
  }

  let customAt = null;
  if (values.reminder_preference === 'custom') {
    if (!values.custom_date || !values.custom_time) {
      errors.custom_date = 'Pick the date and time for your reminder.';
    } else {
      customAt = combineLocal(values.custom_date, values.custom_time);
      if (!customAt) errors.custom_date = 'That reminder date or time is not valid.';
      else if (customAt <= now) errors.custom_date = 'Choose a reminder time that is still in the future.';
      else if (when && customAt >= when) errors.custom_date = 'The reminder must be before the contest starts.';
    }
  }

  if (!errors.contest_name && !errors.platform && when) {
    const dup = existing.some(
      (c) =>
        c.id !== editingId &&
        c.platform === values.platform &&
        c.contest_name.trim().toLowerCase() === name.toLowerCase() &&
        new Date(c.contest_date).getTime() === when.getTime(),
    );
    if (dup) errors.contest_name = 'You already added this contest at this time.';
  }

  return { errors, valid: Object.keys(errors).length === 0, when, customAt };
}
