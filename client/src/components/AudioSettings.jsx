import React, { useState } from 'react';
import { SlidersHorizontal, RotateCcw, ChevronDown } from 'lucide-react';

export default function AudioSettings({
  rate,
  onRateChange,
  pitch,
  onPitchChange,
  format,
  onFormatChange,
  onReset,
  disabled,
}) {
  const [open, setOpen] = useState(false);
  const isModified = rate !== 1 || pitch !== 0 || format !== 'mp3';

  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/50">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-semibold text-slate-700 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
      >
        <span className="flex items-center gap-2">
          <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
          Voice Tuning (Speed, Pitch &amp; Format)
          {isModified && (
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
              Custom
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="animate-fade-in space-y-4 border-t border-slate-200/80 px-4 py-4 dark:border-slate-800">
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Speaking Speed */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="rate-slider" className="font-medium text-slate-600 dark:text-slate-300">
                  Speaking Speed
                </label>
                <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-300">
                  {rate.toFixed(2)}×
                </span>
              </div>
              <input
                id="rate-slider"
                type="range"
                min="0.5"
                max="2.0"
                step="0.05"
                value={rate}
                disabled={disabled}
                onChange={(e) => onRateChange(parseFloat(e.target.value))}
                className="studio-slider w-full bg-slate-200 dark:bg-slate-700"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>0.5× Slower</span>
                <span>1.0×</span>
                <span>2.0× Faster</span>
              </div>
            </div>

            {/* Pitch */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="pitch-slider" className="font-medium text-slate-600 dark:text-slate-300">
                  Voice Pitch
                </label>
                <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-300">
                  {pitch > 0 ? `+${pitch}` : pitch}
                </span>
              </div>
              <input
                id="pitch-slider"
                type="range"
                min="-10"
                max="10"
                step="1"
                value={pitch}
                disabled={disabled}
                onChange={(e) => onPitchChange(parseInt(e.target.value, 10))}
                className="studio-slider w-full bg-slate-200 dark:bg-slate-700"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>Lower</span>
                <span>Default</span>
                <span>Higher</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Format:</span>
              {['mp3', 'webm'].map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  disabled={disabled}
                  onClick={() => onFormatChange(fmt)}
                  className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold uppercase transition ${
                    format === fmt
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>

            {isModified && (
              <button
                type="button"
                onClick={onReset}
                disabled={disabled}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-300"
              >
                <RotateCcw className="h-3 w-3" />
                Reset defaults
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
