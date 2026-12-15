// PHASE 1 MOCK: one demo account stored in this browser. No password is stored or checked.
// Replaced by Supabase Auth in Phase 2 with the same function names.
const ACCOUNT_KEY = 'codesync.mock.account';
const SESSION_KEY = 'codesync.mock.session';
const delay = (ms = 200) => new Promise((r) => setTimeout(r, ms));

export const DEFAULT_PROFILE = {
  full_name: '',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
  default_reminder_time: '08:00',
  default_reminder_policy: 'smart',
  min_prep_minutes: 180,
  notifications_enabled: false,
};

function readAccount() {
  const raw = localStorage.getItem(ACCOUNT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error('Your saved account could not be read. Clear this site\'s data in your browser and reload.');
  }
}

function writeAccount(account) {
  try {
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
  } catch {
    throw new Error('Could not save to this browser. Free up storage space and try again.');
  }
}

function validateEmail(email) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address.');
}

function validatePassword(password) {
  if (!password || password.length < 8) throw new Error('Use a password with at least 8 characters.');
}

export async function getSession() {
  const account = readAccount();
  return account && localStorage.getItem(SESSION_KEY) === '1' ? account : null;
}

export async function signUp({ full_name, email, password }) {
  await delay();
  if (!full_name.trim()) throw new Error('Enter your name.');
  validateEmail(email);
  validatePassword(password);
  const account = { id: 'demo-user', email: email.trim(), profile: { ...DEFAULT_PROFILE, full_name: full_name.trim() } };
  writeAccount(account);
  localStorage.setItem(SESSION_KEY, '1');
  return account;
}

export async function signIn({ email, password }) {
  await delay();
  validateEmail(email);
  validatePassword(password);
  const account = readAccount();
  if (!account || account.email.toLowerCase() !== email.trim().toLowerCase()) {
    throw new Error('No account found for that email. Create an account first.');
  }
  localStorage.setItem(SESSION_KEY, '1');
  return account;
}

export async function signOut() {
  localStorage.removeItem(SESSION_KEY);
}

export async function updateProfile(patch) {
  await delay(100);
  const account = readAccount();
  if (!account) throw new Error('Your session expired. Log in again.');
  const next = { ...account, profile: { ...account.profile, ...patch } };
  writeAccount(next);
  return next;
}

export async function changePassword({ password }) {
  await delay();
  validatePassword(password);
  // Mock only: nothing is stored.
}
