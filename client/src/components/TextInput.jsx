import React from 'react';
import { Trash2, Sparkles, Type } from 'lucide-react';

function countWords(text) {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export default function TextInput({
  value,
  onChange,
  maxLength,
  onClear,
  onLoadSample,
  onSubmitShortcut,
  validationError,
  disabled,
}) {
  const charCount = value.length;
  const wordCount = countWords(value);
  const ratio = maxLength > 0 ? charCount / maxLength : 0;
  const isOverLimit = charCount > maxLength;
  const isNearLimit = ratio >= 0.85 && !isOverLimit;

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && onSubmitShortcut) {
      e.preventDefault();
      onSubmitShortcut();
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="tts-text-input"
          className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100"
        >
          <Type className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          Enter your text
        </label>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onLoadSample}
            disabled={disabled}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50/70 px-2.5 py-1 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-50 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Sample text
          </button>

          {charCount > 0 && (
            <button
              type="button"
              onClick={onClear}
              disabled={disabled}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-red-500/40 dark:hover:bg-red-500/10 dark:hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="relative">
        <textarea
          id="tts-text-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          rows={6}
          placeholder="Type or paste the text you want to convert into natural-sounding speech..."
          className={`w-full resize-y rounded-2xl border bg-slate-50/60 px-4 py-3.5 text-sm leading-relaxed text-slate-900 placeholder-slate-400 transition focus:bg-white focus:outline-none focus:ring-4 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:bg-slate-950 ${
            isOverLimit || validationError
              ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
              : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/15 dark:border-slate-700 dark:focus:border-indigo-400'
          }`}
        />
      </div>

      {/* Bottom meta strip */}
      <div className="space-y-1.5">
        <div className="h-1 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-200 ${
              isOverLimit
                ? 'bg-red-500'
                : isNearLimit
                ? 'bg-amber-500'
                : 'bg-indigo-500'
            }`}
            style={{ width: `${Math.min(100, ratio * 100)}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
            <span className="font-mono">
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
            </span>
            <span className="hidden text-slate-300 sm:inline dark:text-slate-700">•</span>
            <span className="hidden text-slate-400 sm:inline dark:text-slate-500">
              Press <kbd className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 font-mono text-[10px] text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">Ctrl</kbd> + <kbd className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 font-mono text-[10px] text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">Enter</kbd> to generate
            </span>
          </div>

          <span
            className={`font-mono font-medium ${
              isOverLimit
                ? 'text-red-600 dark:text-red-400'
                : isNearLimit
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {charCount} / {maxLength} chars
          </span>
        </div>

        {validationError && (
          <p className="text-xs font-medium text-red-600 dark:text-red-400" role="alert">
            {validationError}
          </p>
        )}
      </div>
    </div>
  );
}
