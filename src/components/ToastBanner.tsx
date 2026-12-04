import { useEffect, useState } from 'react';
import type { ToastMessage, ToastType } from '../types/product';
import {
  CloseIcon,
  ErrorCircleIcon,
  InfoCircleIcon,
  WarningIcon,
} from './Icons';

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

const THEMES: Record<ToastType, { classes: string }> = {
  error: { classes: 'bg-rose-50 text-rose-900 border-rose-200' },
  warning: { classes: 'bg-amber-50 text-amber-900 border-amber-200' },
  info: { classes: 'bg-emerald-50 text-emerald-900 border-emerald-200' },
};

function ToastIcon({ type }: { type: ToastType }) {
  if (type === 'error') {
    return <ErrorCircleIcon className="w-5 h-5 text-rose-600" />;
  }
  if (type === 'warning') {
    return <WarningIcon className="w-5 h-5 text-amber-600" />;
  }
  return <InfoCircleIcon className="w-5 h-5 text-emerald-600" />;
}

export function ToastBanner({ toast, onDismiss }: ToastBannerProps) {
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    // Keep warnings and errors persistent until dismissed; auto-dismiss info notices unless paused
    if (!toast || toast.type !== 'info' || isPaused) return;

    const timer = window.setTimeout(() => {
      onDismiss();
    }, 6000);

    return () => window.clearTimeout(timer);
  }, [toast, isPaused, onDismiss]);

  return (
    <div role="region" aria-label="Notifications">
      {toast ? (
        <div
          role={toast.type === 'error' ? 'alert' : 'status'}
          aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
          className={`transition-all duration-300 rounded-2xl p-3.5 text-sm font-medium flex items-start gap-3 shadow-sm border ${THEMES[toast.type].classes}`}
        >
          <div className="shrink-0 mt-0.5">
            <ToastIcon type={toast.type} />
          </div>
          <p className="flex-1 leading-snug">{toast.message}</p>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="shrink-0 text-current opacity-70 hover:opacity-100 p-1 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div aria-live="polite" className="sr-only" />
      )}
    </div>
  );
}
