import React from 'react';
import { AlertCircle, X, Volume2 } from 'lucide-react';

export default function ErrorMessage({ error, onDismiss, onBrowserSpeakFallback, canFallback }) {
  if (!error) return null;

  return (
    <div
      role="alert"
      className="animate-fade-in flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold">Unable to generate speech</p>
          {error.status > 0 && (
            <span className="rounded bg-red-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-red-700 dark:bg-red-500/20 dark:text-red-300">
              HTTP {error.status}
            </span>
          )}
        </div>
        <p className="text-xs leading-relaxed text-red-700 dark:text-red-300">{error.message}</p>

        {canFallback && onBrowserSpeakFallback && (
          <button
            type="button"
            onClick={onBrowserSpeakFallback}
            className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-2.5 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-100 dark:border-red-500/40 dark:bg-slate-900 dark:text-red-300 dark:hover:bg-red-500/20"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Listen using Browser Speech API instead
          </button>
        )}
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="rounded-lg p-1 text-red-500 transition hover:bg-red-100 dark:hover:bg-red-500/20"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
