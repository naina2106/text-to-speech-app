import React from 'react';
import { Mic, Star } from 'lucide-react';

export default function VoiceSelector({
  voices,
  value,
  onChange,
  favorites = [],
  onToggleFavorite,
  disabled,
}) {
  const isFavorite = favorites.includes(value);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label
          htmlFor="voice-select"
          className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100"
        >
          <Mic className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          Voice
        </label>

        {value && onToggleFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(value)}
            title={isFavorite ? 'Remove from favorites' : 'Save voice as favorite'}
            className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium transition ${
              isFavorite
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-slate-400 hover:text-amber-500 dark:text-slate-500'
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
            {isFavorite ? 'Saved' : 'Favorite'}
          </button>
        )}
      </div>

      <div className="relative">
        <select
          id="voice-select"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled || voices.length === 0}
          className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-9 text-sm font-medium text-slate-800 shadow-sm transition hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-600"
        >
          {voices.length === 0 ? (
            <option value="">No voices available</option>
          ) : (
            voices.map((v) => (
              <option key={v.id} value={v.id}>
                {favorites.includes(v.id) ? '★ ' : ''}
                {v.name} ({v.gender} • {v.style})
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
