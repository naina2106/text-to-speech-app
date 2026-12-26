import React from 'react';
import { Download } from 'lucide-react';

export default function DownloadButton({ audioData }) {
  if (!audioData?.fullDownloadUrl && !audioData?.fullAudioUrl) return null;

  const href = audioData.fullDownloadUrl || audioData.fullAudioUrl;
  const format = (audioData.format || 'mp3').toLowerCase();
  const safeName = `speech-${(audioData.language || 'audio').toLowerCase()}.${format}`;

  return (
    <a
      href={href}
      download={safeName}
      className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-indigo-500/50 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-300"
    >
      <Download className="h-4 w-4" />
      Download Audio ({format.toUpperCase()})
    </a>
  );
}
