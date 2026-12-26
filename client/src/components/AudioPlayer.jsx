import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, AudioLines } from 'lucide-react';

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

const WAVE_BARS = [40, 75, 55, 95, 65, 85, 45, 90, 60, 80, 50, 70, 38, 68, 88, 52];

export default function AudioPlayer({ audioData, autoPlay = false }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioData?.fullAudioUrl) return;

    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    audio.load();

    if (autoPlay) {
      audio.play().catch(() => {
        // Browser may block autoplay without direct user gesture
      });
    }
  }, [audioData?.fullAudioUrl, autoPlay]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  if (!audioData) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100/80 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
          <AudioLines className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Your audio will appear here
        </h3>
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Enter text on the left, choose a language and voice, and click{' '}
          <span className="font-medium text-slate-700 dark:text-slate-200">Generate Speech</span>.
        </p>
      </div>
    );
  }

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(() => {});
    }
  };

  const handleSeek = (e) => {
    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  const handleVolumeChange = (e) => {
    const nextVol = parseFloat(e.target.value);
    setVolume(nextVol);
    if (nextVol > 0 && isMuted) setIsMuted(false);
  };

  const cyclePlaybackRate = () => {
    const rates = [0.75, 1, 1.25, 1.5, 2];
    const nextIdx = (rates.indexOf(playbackRate) + 1) % rates.length;
    setPlaybackRate(rates[nextIdx]);
  };

  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="animate-fade-in space-y-4 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/60 p-5 shadow-sm dark:border-indigo-500/20 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40">
      {/* Hidden native audio element */}
      <audio
        ref={audioRef}
        src={audioData.fullAudioUrl}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
      />

      {/* Top info & animated waveform */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Ready
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {audioData.format || 'mp3'}
            </span>
            {audioData.generationTimeMs && (
              <span className="text-[11px] text-slate-400">
                {(audioData.generationTimeMs / 1000).toFixed(2)}s
              </span>
            )}
          </div>
          <p className="mt-1.5 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
            {audioData.voiceName || audioData.voice} · {audioData.languageName || audioData.language}
          </p>
        </div>

        {/* Animated waveform visualizer */}
        <div className="flex h-8 shrink-0 items-center gap-[3px]" aria-hidden="true">
          {WAVE_BARS.slice(0, 10).map((height, idx) => (
            <span
              key={idx}
              className={`w-[3px] rounded-full bg-indigo-500 transition-all duration-300 dark:bg-indigo-400 ${
                isPlaying ? 'animate-wave' : 'opacity-40'
              }`}
              style={{
                height: `${isPlaying ? height : Math.max(25, height * 0.45)}%`,
                animationDelay: `${idx * 0.08}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Main controls */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white shadow-md shadow-indigo-500/30 transition hover:bg-indigo-500 active:scale-95 focus:outline-none focus:ring-4 focus:ring-indigo-500/30"
        >
          {isPlaying ? <Pause className="h-5 w-5 fill-current" /> : <Play className="ml-0.5 h-5 w-5 fill-current" />}
        </button>

        {/* Seek bar */}
        <div className="flex-1 space-y-1">
          <input
            type="range"
            min="0"
            max={duration || 0}
            step="0.01"
            value={currentTime}
            onChange={handleSeek}
            aria-label="Seek audio position"
            className="studio-slider w-full cursor-pointer"
            style={{
              background: `linear-gradient(to right, #4f46e5 ${progressPct}%, rgba(148,163,184,0.3) ${progressPct}%)`,
            }}
          />
          <div className="flex justify-between font-mono text-[11px] text-slate-500 dark:text-slate-400">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      </div>

      {/* Secondary controls: volume + playback speed */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsMuted((prev) => !prev)}
            aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            {isMuted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
            aria-label="Volume"
            className="studio-slider w-24 cursor-pointer bg-slate-200 dark:bg-slate-700"
          />
          <span className="w-8 font-mono text-[11px] text-slate-500 dark:text-slate-400">
            {Math.round((isMuted ? 0 : volume) * 100)}%
          </span>
        </div>

        <button
          type="button"
          onClick={cyclePlaybackRate}
          title="Cycle playback speed"
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          {playbackRate}×
        </button>
      </div>
    </div>
  );
}
