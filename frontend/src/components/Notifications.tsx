/**
 * Notifications — floating error and info toasts driven by AppContext.
 * Errors persist until dismissed; info messages auto-dismiss.
 */
import { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { CloseIcon } from '@/components/ui/Icons';

export function Notifications() {
  const { error, dismissError, infoMessage } = useApp();
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    if (!infoMessage) return;
    setShowInfo(true);
    const timer = window.setTimeout(() => setShowInfo(false), 5000);
    return () => window.clearTimeout(timer);
  }, [infoMessage]);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 z-50 flex flex-col items-center gap-3 px-4">
      {error && (
        <div
          role="alert"
          className="pointer-events-auto flex w-full max-w-xl animate-fade-in items-start gap-3 rounded-2xl bg-red-50 p-4 shadow-card ring-1 ring-red-200 dark:bg-red-950/60 dark:ring-red-900"
        >
          <span className="mt-0.5 text-xl" aria-hidden>⚠️</span>
          <div className="flex-1">
            <p className="font-semibold text-red-700 dark:text-red-300">
              Something went wrong
            </p>
            <p className="text-sm text-red-600 dark:text-red-300/80">{error.message}</p>
          </div>
          <button
            type="button"
            onClick={dismissError}
            aria-label="Dismiss"
            className="rounded-lg p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
      )}

      {showInfo && infoMessage && (
        <div
          role="status"
          className="pointer-events-auto flex w-full max-w-xl animate-fade-in items-start gap-3 rounded-2xl bg-brand-50 p-4 shadow-card ring-1 ring-brand-200 dark:bg-slate-800 dark:ring-slate-700"
        >
          <span className="mt-0.5 text-xl" aria-hidden>💡</span>
          <p className="flex-1 text-sm font-medium text-brand-800 dark:text-brand-200">
            {infoMessage}
          </p>
          <button
            type="button"
            onClick={() => setShowInfo(false)}
            aria-label="Dismiss"
            className="rounded-lg p-1 text-brand-500 hover:bg-brand-100 dark:hover:bg-slate-700"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}
