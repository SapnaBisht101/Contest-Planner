import { NavLink, Outlet, Link } from 'react-router-dom';
import { LayoutDashboard, ListChecks, CalendarDays, Settings, Plus, Code2 } from 'lucide-react';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/contests', label: 'Contests', icon: ListChecks },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/settings', label: 'Settings', icon: Settings },
];

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white">
        <Code2 size={18} aria-hidden="true" />
      </span>
      CodeSync
    </Link>
  );
}

export default function AppShell() {
  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-line bg-raised/60 p-4 md:flex">
        <div className="px-2 py-2"><Logo /></div>
        <Link to="/contests/new" className="btn-primary mt-6 w-full"><Plus size={16} aria-hidden="true" />Add contest</Link>
        <nav aria-label="Main" className="mt-6 flex flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive ? 'bg-card text-ink' : 'text-muted hover:bg-card/60 hover:text-ink'}`
              }
            >
              <Icon size={18} aria-hidden="true" />{label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-base/95 px-4 py-3 backdrop-blur md:hidden">
        <Logo />
        <Link to="/contests/new" className="btn-primary px-3 py-1.5"><Plus size={16} aria-hidden="true" />Add</Link>
      </header>

      <main className="md:pl-60">
        <div className="border-b border-line bg-raised/40 px-4 py-2 text-xs text-muted md:px-8">
          Demo mode: your data is stored in this browser only until Supabase is connected.
        </div>
        <div className="mx-auto max-w-5xl px-4 py-6 pb-28 md:px-8 md:pb-10">
          <Outlet />
        </div>
      </main>

      {/* Mobile bottom nav */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-raised/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `flex flex-col items-center gap-1 py-2.5 text-xs font-medium ${isActive ? 'text-ink' : 'text-muted'}`}
          >
            <Icon size={20} aria-hidden="true" />{label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
