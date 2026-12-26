import React from 'react';
import { Globe } from 'lucide-react';

export default function LanguageSelector({ languages, value, onChange, disabled }) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor="language-select"
        className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100"
      >
        <Globe className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
        Language
      </label>

      <div className="relative">
        <select
          id="language-select"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled || languages.length === 0}
          className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-9 text-sm font-medium text-slate-800 shadow-sm transition hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-600"
        >
          {languages.length === 0 ? (
            <option value="">Loading languages...</option>
          ) : (
            languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
                {lang.nativeName && lang.nativeName !== lang.name ? ` — ${lang.nativeName}` : ''}
              </option>
            ))
          )}
        </select>

        <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>
  );
}
