# CodeSync

Contest reminders for competitive programmers. Add a contest once and get a push notification on the right morning, even when the app is closed.

**Status: Phase 1 of 6 (frontend MVP on mock data).** Accounts and contests are stored in your browser's localStorage. Supabase, reminders on a backend scheduler, and push notifications arrive in Phases 2 to 4.

## Run locally

Requires Node 18 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # reminder and validation tests (no extra dependencies)
npm run build      # production build check
```

Sign up with any name, an email, and a password of 8+ characters. In demo mode no password is stored or checked.

## What works in Phase 1

- Sign up, log in, log out, protected routes (mock auth)
- Dashboard: next-contest countdown, upcoming and today counts, upcoming list, empty states
- Add and edit contest with validation (invalid or past dates and times, bad URLs, duplicates), delete with confirmation
- Contests page: All, Upcoming, Today and Past views, search by name, platform filter, sort by date
- Monthly calendar with a per-day list
- Reminder preferences (smart, morning of, morning before, custom, optional 1 hour before) with a live preview of when you will be reminded
- Settings: profile, timezone, password form, default reminder time, policy and preparation window
- Responsive layout with sidebar on desktop and bottom navigation on mobile

## Not built yet

| Phase | Adds |
|---|---|
| 2 | Supabase auth, migrations, RLS, real CRUD (also password reset) |
| 3 | Backend reminder calculator, reminder rows, pg_cron, `process-reminders` Edge Function |
| 4 | Firebase Cloud Messaging, service worker, device registration, real push notifications |
| 5 | PWA manifest and icons, Vercel deployment, full setup docs |
| 6 | Automatic contest fetching |

The push-notification toggle in Settings is disabled until Phase 4. Nothing in this app sends a notification yet.

## Notes

- `src/utils/reminderUtils.js` is a preview-only calculator that uses the device timezone. In Phase 3 the source of truth moves to `supabase/functions/_shared/reminder.ts` and the form will call the backend for its preview.
- `src/services/*` are mock implementations with the function signatures the Supabase versions will keep.
- Provider hooks are `.jsx` (`useAuth.jsx`, `useContests.jsx`) because they contain JSX.
