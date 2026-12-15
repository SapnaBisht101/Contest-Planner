import { Code2 } from 'lucide-react';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center gap-2 text-lg font-semibold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white"><Code2 size={18} aria-hidden="true" /></span>
          CodeSync
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mb-6 mt-1 text-sm text-muted">{subtitle}</p>
        <div className="card p-5">{children}</div>
        <p className="mt-5 text-center text-sm text-muted">{footer}</p>
        <p className="mt-6 text-center text-xs text-muted">Demo mode: accounts are stored in this browser only until Supabase is connected.</p>
      </div>
    </div>
  );
}
