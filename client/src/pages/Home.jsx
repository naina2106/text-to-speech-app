import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AudioWaveform, Moon, Sun, Wifi, WifiOff, RefreshCw } from 'lucide-react';
import TextInput from '../components/TextInput';
import LanguageSelector from '../components/LanguageSelector';
import VoiceSelector from '../components/VoiceSelector';
import AudioSettings from '../components/AudioSettings';
import GenerateButton from '../components/GenerateButton';
import AudioPlayer from '../components/AudioPlayer';
import DownloadButton from '../components/DownloadButton';
import ErrorMessage from '../components/ErrorMessage';
import SpeechHistory from '../components/SpeechHistory';
import { fetchHealth, fetchVoices, generateSpeechApi, normalizeApiError } from '../services/ttsApi';

const DEFAULT_MAX_LENGTH = 1000;
const HISTORY_STORAGE_KEY = 'voxstudio_history_v1';
const FAVORITES_STORAGE_KEY = 'voxstudio_favorites_v1';
const THEME_STORAGE_KEY = 'voxstudio_theme_v1';

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function Home() {
  const [darkMode, setDarkMode] = useState(() => loadJson(THEME_STORAGE_KEY, false));
  const [health, setHealth] = useState(null);
  const [serverOnline, setServerOnline] = useState(true);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  const [languages, setLanguages] = useState([]);
  const [voices, setVoices] = useState([]);
  const [maxTextLength, setMaxTextLength] = useState(DEFAULT_MAX_LENGTH);

  const [text, setText] = useState('Hello! Welcome to the Text-to-Speech application.');
  const [selectedLanguage, setSelectedLanguage] = useState('en-US');
  const [selectedVoice, setSelectedVoice] = useState('');
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(0);
  const [format, setFormat] = useState('mp3');

  const [loading, setLoading] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [apiError, setApiError] = useState(null);
  const [audioData, setAudioData] = useState(null);
  const [autoPlayNext, setAutoPlayNext] = useState(false);

  const [favorites, setFavorites] = useState(() => loadJson(FAVORITES_STORAGE_KEY, []));
  const [history, setHistory] = useState(() => loadJson(HISTORY_STORAGE_KEY, []));

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const loadBackendMetadata = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const [healthRes, voicesRes] = await Promise.all([fetchHealth(), fetchVoices()]);
      setHealth(healthRes);
      setServerOnline(true);
      setMaxTextLength(healthRes.maxTextLength || DEFAULT_MAX_LENGTH);

      const loadedLanguages = voicesRes.languages || [];
      const loadedVoices = voicesRes.voices || [];
      setLanguages(loadedLanguages);
      setVoices(loadedVoices);

      if (loadedLanguages.length > 0) {
        const defaultLang = loadedLanguages.some((l) => l.code === 'en-US')
          ? 'en-US'
          : loadedLanguages[0].code;
        setSelectedLanguage((prev) =>
          loadedLanguages.some((l) => l.code === prev) ? prev : defaultLang
        );
      }

      setApiError(null);
    } catch (err) {
      setServerOnline(false);
      setApiError(normalizeApiError(err));
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    loadBackendMetadata();
  }, [loadBackendMetadata]);

  const filteredVoices = useMemo(
    () => voices.filter((v) => v.language === selectedLanguage),
    [voices, selectedLanguage]
  );

  // Keep selected voice synchronized with selected language
  useEffect(() => {
    if (filteredVoices.length === 0) {
      setSelectedVoice('');
      return;
    }
    if (!filteredVoices.some((v) => v.id === selectedVoice)) {
      const favVoice = filteredVoices.find((v) => favorites.includes(v.id));
      setSelectedVoice((favVoice || filteredVoices[0]).id);
    }
  }, [filteredVoices, selectedVoice, favorites]);

  const currentLanguageObj = useMemo(
    () => languages.find((l) => l.code === selectedLanguage) || null,
    [languages, selectedLanguage]
  );

  const handleTextChange = (nextVal) => {
    setText(nextVal);
    if (validationError) setValidationError('');
  };

  const handleClearText = () => {
    setText('');
    setValidationError('');
    setApiError(null);
  };

  const handleLoadSample = () => {
    const sample =
      currentLanguageObj?.sampleText ||
      'Hello! Welcome to the Text-to-Speech application. Convert any written text into natural-sounding speech.';
    setText(sample);
    setValidationError('');
    setApiError(null);
  };

  const handleToggleFavorite = (voiceId) => {
    setFavorites((prev) =>
      prev.includes(voiceId) ? prev.filter((id) => id !== voiceId) : [...prev, voiceId]
    );
  };

  const handleResetSettings = () => {
    setRate(1);
    setPitch(0);
    setFormat('mp3');
  };

  const handleGenerate = async () => {
    setApiError(null);
    const trimmed = text.trim();

    if (!trimmed) {
      setValidationError('Please enter some text before generating speech.');
      return;
    }

    if (trimmed.length > maxTextLength) {
      setValidationError(
        `Text exceeds the maximum allowed limit of ${maxTextLength} characters (${trimmed.length}/${maxTextLength}).`
      );
      return;
    }

    if (!selectedLanguage || !selectedVoice) {
      setValidationError('Please select both a language and a voice.');
      return;
    }

    setValidationError('');
    setLoading(true);

    try {
      const result = await generateSpeechApi({
        text: trimmed,
        language: selectedLanguage,
        voice: selectedVoice,
        rate,
        pitch,
        format,
      });

      const entry = {
        ...result,
        id: result.filename || `${Date.now()}`,
        text: trimmed,
        createdAt: new Date().toISOString(),
      };

      setAutoPlayNext(true);
      setAudioData(entry);
      setServerOnline(true);
      setHistory((prev) => [entry, ...prev].slice(0, 15));
    } catch (err) {
      setApiError(normalizeApiError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleBrowserSpeakFallback = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.trim());
    utterance.lang = selectedLanguage || 'en-US';
    utterance.rate = rate;
    window.speechSynthesis.speak(utterance);
  };

  const canUseBrowserFallback =
    typeof window !== 'undefined' && 'speechSynthesis' in window && text.trim().length > 0;

  return (
    <div className="relative min-h-screen overflow-x-clip bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Subtle decorative gradient aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-80 bg-gradient-to-b from-indigo-100/70 via-violet-50/40 to-transparent dark:from-indigo-950/40 dark:via-slate-950/20"
      />

      {/* Top Navigation */}
      <header className="relative z-10 border-b border-slate-200/70 bg-white/75 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/75">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25">
              <AudioWaveform className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-white">
                VoxStudio
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Text-to-Speech · React + Node.js + Express
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Live server status badge */}
            <button
              type="button"
              onClick={loadBackendMetadata}
              title="Refresh backend status"
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition sm:inline-flex ${
                serverOnline
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                  : 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300'
              }`}
            >
              {serverOnline ? (
                <>
                  <Wifi className="h-3.5 w-3.5" />
                  <span>{health?.providerLabel || 'API Connected'}</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5" />
                  <span>Backend Offline</span>
                  <RefreshCw className="h-3 w-3" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-500/50"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
        {/* Hero heading */}
        <div className="mb-8 max-w-2xl">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Convert text into natural speech
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Enter or paste text, pick a language and neural voice, tune speaking speed or pitch, and
            play or download your generated audio instantly.
          </p>
        </div>

        {/* Workspace Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Panel: Composer */}
          <section className="space-y-5 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <TextInput
              value={text}
              onChange={handleTextChange}
              maxLength={maxTextLength}
              onClear={handleClearText}
              onLoadSample={handleLoadSample}
              onSubmitShortcut={handleGenerate}
              validationError={validationError}
              disabled={loading}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <LanguageSelector
                languages={languages}
                value={selectedLanguage}
                onChange={setSelectedLanguage}
                disabled={loading || loadingCatalog}
              />

              <VoiceSelector
                voices={filteredVoices}
                value={selectedVoice}
                onChange={setSelectedVoice}
                favorites={favorites}
                onToggleFavorite={handleToggleFavorite}
                disabled={loading || loadingCatalog}
              />
            </div>

            <AudioSettings
              rate={rate}
              onRateChange={setRate}
              pitch={pitch}
              onPitchChange={setPitch}
              format={format}
              onFormatChange={setFormat}
              onReset={handleResetSettings}
              disabled={loading}
            />

            <ErrorMessage
              error={apiError}
              onDismiss={() => setApiError(null)}
              canFallback={canUseBrowserFallback}
              onBrowserSpeakFallback={handleBrowserSpeakFallback}
            />

            <GenerateButton
              onClick={handleGenerate}
              loading={loading}
              disabled={loadingCatalog || !serverOnline || languages.length === 0}
            />
          </section>

          {/* Right Panel: Audio Player, Download & History */}
          <aside className="space-y-5 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Generated Audio
              </h3>
              {audioData?.expiresInMinutes && (
                <span className="text-[11px] text-slate-400">
                  Auto-expires in {audioData.expiresInMinutes}m
                </span>
              )}
            </div>

            <AudioPlayer audioData={audioData} autoPlay={autoPlayNext} />

            <DownloadButton audioData={audioData} />

            {history.length > 0 && (
              <div className="border-t border-slate-200/80 pt-5 dark:border-slate-800">
                <SpeechHistory
                  items={history}
                  activeId={audioData?.id}
                  onReplay={(item) => {
                    setAutoPlayNext(true);
                    setAudioData(item);
                    setApiError(null);
                  }}
                  onRestoreText={(item) => {
                    setText(item.text);
                    if (item.language) setSelectedLanguage(item.language);
                    if (item.voice) setSelectedVoice(item.voice);
                  }}
                  onDelete={(id) => {
                    setHistory((prev) => prev.filter((item) => item.id !== id));
                  }}
                  onClearAll={() => setHistory([])}
                />
              </div>
            )}
          </aside>
        </div>

        {/* Footer info */}
        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <p>
            Supported languages: English (US, UK, IN), Hindi, Gujarati, Marathi, Spanish, French &amp; German
          </p>
          <p className="font-mono text-[11px]">
            REST API: <span className="text-indigo-600 dark:text-indigo-400">POST /api/tts</span> ·{' '}
            <span className="text-indigo-600 dark:text-indigo-400">GET /api/voices</span> ·{' '}
            <span className="text-indigo-600 dark:text-indigo-400">GET /api/health</span>
          </p>
        </footer>
      </main>
    </div>
  );
}
