// PHASE 1 MOCK: contests are kept in this browser's localStorage.
// The function signatures are the ones the Supabase-backed version will keep in Phase 2.
import { calculateReminders } from '../utils/reminderUtils.js';

const KEY = 'codesync.mock.contests';
const delay = (ms = 120) => new Promise((r) => setTimeout(r, ms));

function readAll() {
  const raw = localStorage.getItem(KEY);
  if (raw === null) {
    const seeded = seed();
    writeAll(seeded);
    return seeded;
  }
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error('Your saved contests could not be read. Clear this site\'s data in your browser and reload.');
  }
}

function writeAll(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    throw new Error('Could not save to this browser. Free up storage space and try again.');
  }
}

function buildReminders(input, settings, now = new Date()) {
  const { reminders, warnings } = calculateReminders({
    contestAt: input.contest_date,
    preference: input.reminder_preference,
    customAt: input.custom_reminder_at,
    oneHourBefore: input.one_hour_before,
    reminderTime: settings.default_reminder_time,
    minPrepMinutes: settings.min_prep_minutes,
    now,
  });
  return {
    reminders: reminders.map((r) => ({ type: r.type, reminder_time: r.at.toISOString() })),
    warnings,
  };
}

function toRecord(input, settings, base = {}) {
  const { reminders, warnings } = buildReminders(input, settings);
  const nowISO = new Date().toISOString();
  return {
    warnings,
    record: {
      id: base.id || crypto.randomUUID(),
      contest_name: input.contest_name,
      platform: input.platform,
      contest_date: input.contest_date.toISOString(),
      contest_url: input.contest_url,
      reminder_preference: input.reminder_preference,
      custom_reminder_at: input.custom_reminder_at ? input.custom_reminder_at.toISOString() : null,
      one_hour_before: input.one_hour_before,
      reminders,
      created_at: base.created_at || nowISO,
      updated_at: nowISO,
    },
  };
}

function seed() {
  const now = new Date();
  const settings = { default_reminder_time: '08:00', min_prep_minutes: 180 };
  const day = (offset, h, m = 0) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, h, m);
  const samples = [
    ['Codeforces Round (Div. 2)', 'Codeforces', new Date(now.getTime() + 6 * 3600 * 1000), 'https://codeforces.com/contests'],
    ['Weekly Contest', 'LeetCode', day(2, 8, 0), 'https://leetcode.com/contest/'],
    ['Starters', 'CodeChef', day(3, 20, 0), 'https://www.codechef.com/contests'],
    ['AtCoder Beginner Contest', 'AtCoder', day(5, 17, 30), 'https://atcoder.jp/contests/'],
    ['Biweekly Contest', 'LeetCode', day(9, 20, 0), null],
    ['Codeforces Educational Round', 'Codeforces', day(-2, 20, 5), 'https://codeforces.com/contests'],
    ['AtCoder Regular Contest', 'AtCoder', day(-9, 17, 30), null],
  ];
  return samples.map(([contest_name, platform, when, contest_url]) => {
    const { record } = toRecord(
      { contest_name, platform, contest_date: when, contest_url, reminder_preference: 'smart', custom_reminder_at: null, one_hour_before: false },
      settings,
    );
    // Reminders for past contests are not meaningful.
    return when < now ? { ...record, reminders: [] } : record;
  });
}

export async function listContests() {
  await delay();
  return readAll().sort((a, b) => new Date(a.contest_date) - new Date(b.contest_date));
}

export async function getContest(id) {
  await delay(60);
  const found = readAll().find((c) => c.id === id);
  if (!found) throw new Error('That contest does not exist or was deleted.');
  return found;
}

export async function createContest(input, settings) {
  await delay();
  const list = readAll();
  const { record, warnings } = toRecord(input, settings);
  writeAll([...list, record]);
  return { contest: record, warnings };
}

export async function updateContest(id, input, settings) {
  await delay();
  const list = readAll();
  const existing = list.find((c) => c.id === id);
  if (!existing) throw new Error('That contest no longer exists. It may have been deleted.');
  const { record, warnings } = toRecord(input, settings, existing);
  writeAll(list.map((c) => (c.id === id ? record : c)));
  return { contest: record, warnings };
}

export async function deleteContest(id) {
  await delay();
  writeAll(readAll().filter((c) => c.id !== id));
}
