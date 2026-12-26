const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');

function escapeXml(unsafe) {
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function createHttpError(status, message, code) {
  const err = new Error(message);
  err.statusCode = status;
  err.code = code;
  return err;
}

function resolveProvider() {
  const configured = (process.env.TTS_PROVIDER || 'auto').toLowerCase().trim();
  const googleKey = process.env.GOOGLE_TTS_API_KEY || (configured === 'google' ? process.env.TTS_API_KEY : '');
  const azureKey = process.env.AZURE_SPEECH_KEY || (configured === 'azure' ? process.env.TTS_API_KEY : '');
  const azureRegion = process.env.AZURE_SPEECH_REGION || process.env.TTS_REGION || 'eastus';
  const elevenKey = process.env.ELEVENLABS_API_KEY || (configured === 'elevenlabs' ? process.env.TTS_API_KEY : '');

  if (configured === 'google') {
    return { name: 'google', apiKey: googleKey };
  }
  if (configured === 'azure') {
    return { name: 'azure', apiKey: azureKey, region: azureRegion };
  }
  if (configured === 'elevenlabs') {
    return { name: 'elevenlabs', apiKey: elevenKey };
  }
  if (configured === 'edge') {
    return { name: 'edge' };
  }

  // Auto-select based on configured environment keys
  if (googleKey) return { name: 'google', apiKey: googleKey };
  if (elevenKey) return { name: 'elevenlabs', apiKey: elevenKey };
  if (azureKey) return { name: 'azure', apiKey: azureKey, region: azureRegion };
  return { name: 'edge' };
}

function getProviderInfo() {
  const active = resolveProvider();
  const labels = {
    edge: 'Edge Neural TTS (Free)',
    google: 'Google Cloud TTS',
    azure: 'Azure Speech Service',
    elevenlabs: 'ElevenLabs',
  };
  return {
    id: active.name,
    label: labels[active.name] || active.name,
    requiresKey: active.name !== 'edge',
    configured: active.name === 'edge' ? true : Boolean(active.apiKey),
  };
}

/**
 * Convert numeric speed (0.5 - 2.0) to SSML percentage string like "+20%" or "-15%".
 */
function rateToPercentage(rate = 1) {
  const pct = Math.round((Number(rate) - 1) * 100);
  return pct >= 0 ? `+${pct}%` : `${pct}%`;
}

/**
 * Convert numeric pitch shift (-10 to +10) to SSML Hz offset string like "+20Hz" or "-20Hz".
 */
function pitchToHz(pitch = 0) {
  const hz = Math.round(Number(pitch) * 5);
  return hz >= 0 ? `+${hz}Hz` : `${hz}Hz`;
}

async function synthesizeWithEdge({ text, voice, rate = 1, pitch = 0, format = 'mp3' }) {
  const tts = new MsEdgeTTS({
    connectionTimeoutMs: 12000,
    synthesisTimeoutMs: 30000,
  });

  const outputFormat =
    format === 'webm'
      ? OUTPUT_FORMAT.WEBM_24KHZ_16BIT_MONO_OPUS
      : OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3;

  try {
    await tts.setMetadata(voice.id, outputFormat);

    const safeText = escapeXml(text);
    const { audioStream } = tts.toStream(safeText, {
      rate: rateToPercentage(rate),
      pitch: pitchToHz(pitch),
    });

    const buffer = await new Promise((resolve, reject) => {
      const chunks = [];
      let settled = false;

      audioStream.on('data', (chunk) => {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      });

      audioStream.on('end', () => {
        if (settled) return;
        settled = true;
        resolve(Buffer.concat(chunks));
      });

      audioStream.on('close', () => {
        if (settled) return;
        settled = true;
        resolve(Buffer.concat(chunks));
      });

      audioStream.on('error', (err) => {
        if (settled) return;
        settled = true;
        reject(err);
      });
    });

    if (!buffer || buffer.length === 0) {
      throw createHttpError(503, 'TTS provider returned empty audio data.', 'EMPTY_AUDIO');
    }

    return { buffer, format: format === 'webm' ? 'webm' : 'mp3', provider: 'edge' };
  } catch (err) {
    if (err.statusCode) throw err;
    throw createHttpError(
      503,
      `Unable to reach the free neural TTS service. Check your internet connection or configure a cloud API key in .env. (${err.message})`,
      'PROVIDER_UNAVAILABLE'
    );
  } finally {
    try {
      if (typeof tts.close === 'function') {
        tts.close();
      }
    } catch {
      // Ignore close cleanup errors
    }
  }
}

async function synthesizeWithGoogle({ text, voice, rate = 1, pitch = 0, format = 'mp3', apiKey }) {
  if (!apiKey) {
    throw createHttpError(
      401,
      'Google Cloud TTS API key is missing. Set GOOGLE_TTS_API_KEY or TTS_API_KEY in .env.',
      'MISSING_API_KEY'
    );
  }

  const endpoint =
    process.env.TTS_ENDPOINT ||
    `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(apiKey)}`;

  const audioEncoding = format === 'wav' ? 'LINEAR16' : format === 'ogg' ? 'OGG_OPUS' : 'MP3';

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        input: { text },
        voice: {
          languageCode: voice.language,
          name: voice.googleVoice || undefined,
        },
        audioConfig: {
          audioEncoding,
          speakingRate: Math.min(4.0, Math.max(0.25, Number(rate) || 1)),
          pitch: Math.min(20, Math.max(-20, Number(pitch) || 0)),
        },
      }),
    });
  } catch (err) {
    throw createHttpError(503, `Google TTS network error: ${err.message}`, 'NETWORK_ERROR');
  }

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    if (response.status === 401 || response.status === 403) {
      throw createHttpError(response.status, 'Invalid or unauthorized Google Cloud TTS API key.', 'AUTH_FAILED');
    }
    if (response.status === 429) {
      throw createHttpError(429, 'Google Cloud TTS rate limit exceeded. Please try again later.', 'RATE_LIMITED');
    }
    throw createHttpError(503, `Google Cloud TTS failed (${response.status}): ${errorBody.slice(0, 200)}`, 'PROVIDER_ERROR');
  }

  const data = await response.json();
  if (!data.audioContent) {
    throw createHttpError(503, 'Google Cloud TTS did not return audio data.', 'EMPTY_AUDIO');
  }

  return {
    buffer: Buffer.from(data.audioContent, 'base64'),
    format,
    provider: 'google',
  };
}

async function synthesizeWithAzure({ text, voice, rate = 1, pitch = 0, format = 'mp3', apiKey, region }) {
  if (!apiKey) {
    throw createHttpError(
      401,
      'Azure Speech API key is missing. Set AZURE_SPEECH_KEY or TTS_API_KEY in .env.',
      'MISSING_API_KEY'
    );
  }

  const endpoint =
    process.env.TTS_ENDPOINT ||
    `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`;

  const outputFormat =
    format === 'wav'
      ? 'riff-24khz-16bit-mono-pcm'
      : format === 'ogg'
      ? 'ogg-24khz-16bit-mono-opus'
      : 'audio-24khz-48kbitrate-mono-mp3';

  const ssml = `<speak version='1.0' xml:lang='${voice.language}'><voice xml:lang='${voice.language}' xml:gender='${voice.gender}' name='${voice.azureVoice || voice.id}'><prosody rate='${rateToPercentage(rate)}' pitch='${pitchToHz(pitch)}'>${escapeXml(text)}</prosody></voice></speak>`;

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': apiKey,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': outputFormat,
        'User-Agent': 'tts-web-app',
      },
      body: ssml,
    });
  } catch (err) {
    throw createHttpError(503, `Azure Speech network error: ${err.message}`, 'NETWORK_ERROR');
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw createHttpError(response.status, 'Invalid or unauthorized Azure Speech API key.', 'AUTH_FAILED');
    }
    if (response.status === 429) {
      throw createHttpError(429, 'Azure Speech rate limit exceeded.', 'RATE_LIMITED');
    }
    throw createHttpError(503, `Azure Speech request failed with status ${response.status}.`, 'PROVIDER_ERROR');
  }

  const arrayBuffer = await response.arrayBuffer();
  return {
    buffer: Buffer.from(arrayBuffer),
    format,
    provider: 'azure',
  };
}

async function synthesizeWithElevenLabs({ text, apiKey }) {
  if (!apiKey) {
    throw createHttpError(
      401,
      'ElevenLabs API key is missing. Set ELEVENLABS_API_KEY or TTS_API_KEY in .env.',
      'MISSING_API_KEY'
    );
  }

  const voiceId = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM';
  const endpoint = process.env.TTS_ENDPOINT || `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: { stability: 0.5, similarity_boost: 0.75 },
      }),
    });
  } catch (err) {
    throw createHttpError(503, `ElevenLabs network error: ${err.message}`, 'NETWORK_ERROR');
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw createHttpError(response.status, 'Invalid or unauthorized ElevenLabs API key.', 'AUTH_FAILED');
    }
    if (response.status === 429) {
      throw createHttpError(429, 'ElevenLabs rate limit exceeded.', 'RATE_LIMITED');
    }
    throw createHttpError(503, `ElevenLabs request failed with status ${response.status}.`, 'PROVIDER_ERROR');
  }

  const arrayBuffer = await response.arrayBuffer();
  return {
    buffer: Buffer.from(arrayBuffer),
    format: 'mp3',
    provider: 'elevenlabs',
  };
}

async function synthesizeSpeech(options) {
  const provider = resolveProvider();

  switch (provider.name) {
    case 'google':
      return synthesizeWithGoogle({ ...options, apiKey: provider.apiKey });
    case 'azure':
      return synthesizeWithAzure({ ...options, apiKey: provider.apiKey, region: provider.region });
    case 'elevenlabs':
      return synthesizeWithElevenLabs({ ...options, apiKey: provider.apiKey });
    case 'edge':
    default:
      return synthesizeWithEdge(options);
  }
}

module.exports = {
  synthesizeSpeech,
  getProviderInfo,
  resolveProvider,
};
