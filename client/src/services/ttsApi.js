import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function normalizeApiError(error) {
  if (error.response) {
    const { status, data } = error.response;
    const message =
      data?.error ||
      (status === 429
        ? 'Too many requests. Please wait a moment and try again.'
        : status === 401 || status === 403
        ? 'Authentication failed with the TTS provider. Check your server API key.'
        : status === 503
        ? 'Text-to-Speech service is temporarily unavailable.'
        : `Request failed with status ${status}.`);

    return {
      status,
      code: data?.code || `HTTP_${status}`,
      message,
    };
  }

  if (error.code === 'ECONNABORTED') {
    return {
      status: 408,
      code: 'TIMEOUT',
      message: 'The speech generation request timed out. Try shorter text or check your connection.',
    };
  }

  return {
    status: 0,
    code: 'NETWORK_ERROR',
    message: 'Unable to reach the backend server. Make sure the Express server is running on port 5002.',
  };
}

export function resolveMediaUrl(relativeOrAbsoluteUrl) {
  if (!relativeOrAbsoluteUrl) return '';
  if (/^https?:\/\//i.test(relativeOrAbsoluteUrl)) return relativeOrAbsoluteUrl;
  return `${API_BASE_URL}${relativeOrAbsoluteUrl}`;
}

export async function fetchHealth() {
  const { data } = await apiClient.get('/api/health');
  return data;
}

export async function fetchVoices(languageCode) {
  const params = languageCode ? { language: languageCode } : {};
  const { data } = await apiClient.get('/api/voices', { params });
  return data;
}

export async function generateSpeechApi({ text, language, voice, rate = 1, pitch = 0, format = 'mp3' }) {
  const { data } = await apiClient.post('/api/tts', {
    text,
    language,
    voice,
    rate,
    pitch,
    format,
  });
  return {
    ...data,
    fullAudioUrl: resolveMediaUrl(data.audioUrl),
    fullDownloadUrl: resolveMediaUrl(data.downloadUrl),
  };
}
