import { AlertCircle } from 'lucide-react';

export default function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div role="alert" className="mb-4 flex items-start gap-3 rounded-lg border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">
      <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <p className="flex-1">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="font-semibold underline underline-offset-2">
          Try again
        </button>
      )}
    </div>
  );
}
