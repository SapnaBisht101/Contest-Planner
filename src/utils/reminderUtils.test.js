import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateReminders } from './reminderUtils.js';
import { combineLocal } from './dateUtils.js';
import { validateContest } from './validation.js';

// "Now" is Tuesday 15 Dec 2026, 10:00 local time.
const NOW = new Date(2026, 11, 15, 10, 0);
const at = (d, h, m = 0) => new Date(2026, 11, d, h, m);
const run = (contestAt, extra = {}) => calculateReminders({ contestAt, now: NOW, ...extra });

test('Wednesday 8 PM contest -> Wednesday 8 AM', () => {
  const { reminders } = run(at(16, 20));
  assert.equal(reminders.length, 1);
  assert.deepEqual(reminders[0].at, at(16, 8));
});

test('Saturday 7:30 PM contest -> Saturday 8 AM', () => {
  assert.deepEqual(run(at(19, 19, 30)).reminders[0].at, at(19, 8));
});

test('Sunday 8 AM contest -> Saturday 8 AM', () => {
  assert.deepEqual(run(at(20, 8)).reminders[0].at, at(19, 8));
});

test('Sunday 9 AM contest (inside prep window) -> Saturday 8 AM', () => {
  assert.deepEqual(run(at(20, 9)).reminders[0].at, at(19, 8));
});

test('11 AM contest is exactly 3h after 8 AM -> same day', () => {
  assert.deepEqual(run(at(16, 11)).reminders[0].at, at(16, 8));
});

test('Added after the reminder time -> 1 hour before, with a warning', () => {
  const { reminders, warnings } = run(at(15, 20)); // today 8 PM, now is 10 AM, 8 AM already passed
  assert.equal(reminders[0].type, 'fallback');
  assert.deepEqual(reminders[0].at, at(15, 19));
  assert.equal(warnings.length, 1);
});

test('Contest starting in 30 minutes -> no reminder and a warning', () => {
  const { reminders, warnings } = run(at(15, 10, 30));
  assert.equal(reminders.length, 0);
  assert.equal(warnings.length, 1);
});

test('Custom reminder uses the exact selected time', () => {
  const custom = at(17, 6, 45);
  const { reminders } = run(at(18, 20), { preference: 'custom', customAt: custom });
  assert.deepEqual(reminders[0].at, custom);
  assert.equal(reminders[0].type, 'custom');
});

test('Morning-before preference and optional one-hour-before reminder', () => {
  const { reminders } = run(at(18, 20), { preference: 'morning_before', oneHourBefore: true });
  assert.deepEqual(reminders.map((r) => r.at), [at(17, 8), at(18, 19)]);
});

test('Never returns a reminder in the past', () => {
  const { reminders } = run(at(15, 11), { oneHourBefore: true });
  assert.ok(reminders.every((r) => r.at > NOW));
});

test('combineLocal rejects impossible dates and times', () => {
  assert.equal(combineLocal('2026-02-30', '10:00'), null);
  assert.equal(combineLocal('2026-12-15', '25:00'), null);
  assert.equal(combineLocal('2026-12-15', '10:60'), null);
  assert.ok(combineLocal('2026-12-15', '10:00') instanceof Date);
});

test('validateContest flags missing fields, past times and duplicates', () => {
  const base = { contest_name: 'Round 1', platform: 'Codeforces', date: '2026-12-16', time: '20:00', contest_url: '', reminder_preference: 'smart' };
  assert.equal(validateContest(base, { now: NOW }).valid, true);
  assert.ok(validateContest({ ...base, contest_name: ' ' }, { now: NOW }).errors.contest_name);
  assert.ok(validateContest({ ...base, date: '2026-12-14' }, { now: NOW }).errors.date);
  assert.ok(validateContest({ ...base, contest_url: 'javascript:alert(1)' }, { now: NOW }).errors.contest_url);
  const existing = [{ id: 'x', contest_name: 'round 1', platform: 'Codeforces', contest_date: at(16, 20).toISOString() }];
  assert.ok(validateContest(base, { now: NOW, existing }).errors.contest_name);
  assert.equal(validateContest(base, { now: NOW, existing, editingId: 'x' }).valid, true);
});
