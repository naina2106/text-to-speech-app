const fs = require('fs');
const path = require('path');
const { getLanguages, getVoices } = require('../services/voicesData');
const { synthesizeSpeech, getProviderInfo } = require('../services/ttsService');
const { saveAudioBuffer, resolveSafeAudioPath, getContentType } = require('../utils/tempAudio');
const { MAX_TEXT_LENGTH } = require('../middleware/validateRequest');
const logger = require('../utils/logger');

const AUDIO_TTL_MINUTES = parseInt(process.env.AUDIO_TTL_MINUTES, 10) || 30;

function getHealth(req, res) {
  const provider = getProviderInfo();
  const languages = getLanguages();
  const voices = getVoices();

  res.status(200).json({
    status: 'ok',
    service: 'text-to-speech-api',
    provider: provider.id,
    providerLabel: provider.label,
    providerConfigured: provider.configured,
    maxTextLength: MAX_TEXT_LENGTH,
    supportedLanguagesCount: languages.length,
    supportedVoicesCount: voices.length,
    timestamp: new Date().toISOString(),
  });
}

function listLanguages(req, res) {
  const languages = getLanguages();
  res.status(200).json({
    success: true,
    languages,
  });
}

function listVoices(req, res) {
  const { language } = req.query;
  const voices = getVoices(language);
  const languages = getLanguages();

  if (language && voices.length === 0) {
    return res.status(404).json({
      success: false,
      error: `No voices found for language "${language}".`,
      code: 'LANGUAGE_NOT_FOUND',
    });
  }

  return res.status(200).json({
    success: true,
    provider: getProviderInfo().id,
    languages,
    voices,
  });
}

async function generateSpeech(req, res, next) {
  const startTime = Date.now();
  const { text, language, voice, rate, pitch, format } = req.ttsPayload;

  try {
    logger.info('Synthesizing speech', {
      language: language.code,
      voice: voice.id,
      length: text.length,
      rate,
      pitch,
      format,
    });

    const result = await synthesizeSpeech({ text, voice, rate, pitch, format });
    const { filename } = saveAudioBuffer(result.buffer, result.format);
    const generationTimeMs = Date.now() - startTime;

    res.status(200).json({
      success: true,
      audioUrl: `/audio/${filename}`,
      downloadUrl: `/api/audio/${filename}/download`,
      filename,
      format: result.format,
      language: language.code,
      languageName: language.name,
      voice: voice.id,
      voiceName: voice.name,
      provider: result.provider,
      characterCount: text.length,
      generationTimeMs,
      expiresInMinutes: AUDIO_TTL_MINUTES,
    });
  } catch (err) {
    next(err);
  }
}

function serveAudioFile(req, res) {
  const { filename } = req.params;
  const filePath = resolveSafeAudioPath(filename);

  if (!filePath) {
    return res.status(400).json({
      success: false,
      error: 'Invalid audio filename.',
      code: 'INVALID_FILENAME',
    });
  }

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      success: false,
      error: 'Audio file not found or has expired. Please generate it again.',
      code: 'AUDIO_NOT_FOUND',
    });
  }

  const ext = path.extname(filename).replace('.', '').toLowerCase() || 'mp3';
  const stat = fs.statSync(filePath);
  const contentType = getContentType(ext);

  // Support HTTP range requests for smooth seeking in HTML5 audio players
  const range = req.headers.range;
  if (range) {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
    const chunkSize = end - start + 1;

    if (start >= stat.size || end >= stat.size || start < 0 || start > end) {
      return res.status(416).set('Content-Range', `bytes */${stat.size}`).end();
    }

    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': contentType,
      'Cache-Control': 'private, max-age=1800',
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': stat.size,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'private, max-age=1800',
  });
  fs.createReadStream(filePath).pipe(res);
}

function downloadAudioFile(req, res) {
  const { filename } = req.params;
  const filePath = resolveSafeAudioPath(filename);

  if (!filePath) {
    return res.status(400).json({
      success: false,
      error: 'Invalid audio filename.',
      code: 'INVALID_FILENAME',
    });
  }

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      success: false,
      error: 'Audio file not found or has expired. Please generate it again.',
      code: 'AUDIO_NOT_FOUND',
    });
  }

  const ext = path.extname(filename).replace('.', '').toLowerCase() || 'mp3';
  const downloadName = `speech-${filename.slice(4, 12)}.${ext}`;
  res.setHeader('Content-Type', getContentType(ext));
  res.download(filePath, downloadName);
}

module.exports = {
  getHealth,
  listLanguages,
  listVoices,
  generateSpeech,
  serveAudioFile,
  downloadAudioFile,
};
