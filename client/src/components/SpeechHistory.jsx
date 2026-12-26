import React from 'react';
import { History, Play, Trash2, RotateCcw } from 'lucide-react';

export default function SpeechHistory({ items, activeId, onReplay, onRestoreText, onDelete, onClearAll }) {
  if (!items || items.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <History className="h-3.5 w-3.5" />
          Recent History ({items.length})
        </h3>
        <button
          type="button"
          onClick={onClearAll}
          className="text-xs font-medium text-slate-400 transition hover:text-red-500"
        >
          Clear all
        </button>
      </div>

      <div className="custom-scroll max-h-64 space-y-2 overflow-y-auto pr-1">
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <div
              key={item.id}
              className={`group rounded-xl border p-3 transition ${
                isActive
                  ? 'border-indigo-300 bg-indigo-50/60 dark:border-indigo-500/40 dark:bg-indigo-500/10'
                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
              }`}
            >
              <p className="line-clamp-2 text-xs font-medium leading-relaxed text-slate-700 dark:text-slate-200">
                {item.text}
              </p>

              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="truncate text-[11px] text-slate-400">
                  {item.voiceName} · {item.language}
                </span>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onReplay(item)}
                    title="Load audio in player"
                    className="rounded-md p-1.5 text-indigo-600 transition hover:bg-indigo-100 dark:text-indigo-400 dark:hover:bg-indigo-500/20"
                  >
                    <Play className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRestoreText(item)}
                    title="Load text into editor"
                    className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    title="Remove from history"
                    className="rounded-md p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/15 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
