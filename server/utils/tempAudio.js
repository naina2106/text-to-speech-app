const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const logger = require('./logger');

const TEMP_AUDIO_DIR = path.join(__dirname, '..', 'temp_audio');
const AUDIO_FILENAME_REGEX = /^tts-[a-f0-9-]{36}\.(mp3|wav|ogg|webm)$/i;

function ensureTempDir() {
  if (!fs.existsSync(TEMP_AUDIO_DIR)) {
    fs.mkdirSync(TEMP_AUDIO_DIR, { recursive: true });
  }
  return TEMP_AUDIO_DIR;
}

function generateAudioFilename(format = 'mp3') {
  const safeExt = ['mp3', 'wav', 'ogg', 'webm'].includes(format) ? format : 'mp3';
  return `tts-${uuidv4()}.${safeExt}`;
}

function resolveSafeAudioPath(filename) {
  if (!filename || typeof filename !== 'string' || !AUDIO_FILENAME_REGEX.test(filename)) {
    return null;
  }
  const resolved = path.resolve(TEMP_AUDIO_DIR, filename);
  if (!resolved.startsWith(path.resolve(TEMP_AUDIO_DIR) + path.sep)) {
    return null;
  }
  return resolved;
}

function getContentType(format = 'mp3') {
  switch (format.toLowerCase()) {
    case 'wav':
      return 'audio/wav';
    case 'ogg':
      return 'audio/ogg';
    case 'webm':
      return 'audio/webm';
    case 'mp3':
    default:
      return 'audio/mpeg';
  }
}

function saveAudioBuffer(buffer, format = 'mp3') {
  ensureTempDir();
  const filename = generateAudioFilename(format);
  const filePath = path.join(TEMP_AUDIO_DIR, filename);
  fs.writeFileSync(filePath, buffer);
  return { filename, filePath };
}

function cleanupExpiredAudio(ttlMinutes = 30) {
  try {
    ensureTempDir();
    const now = Date.now();
    const maxAgeMs = ttlMinutes * 60 * 1000;
    const files = fs.readdirSync(TEMP_AUDIO_DIR);
    let removed = 0;

    for (const file of files) {
      if (!AUDIO_FILENAME_REGEX.test(file)) continue;
      const fullPath = path.join(TEMP_AUDIO_DIR, file);
      const stats = fs.statSync(fullPath);
      if (now - stats.mtimeMs > maxAgeMs) {
        fs.unlinkSync(fullPath);
        removed += 1;
      }
    }

    if (removed > 0) {
      logger.info(`Cleaned up ${removed} expired audio file(s)`);
    }
  } catch (err) {
    logger.warn('Failed during temporary audio cleanup', { error: err.message });
  }
}

module.exports = {
  TEMP_AUDIO_DIR,
  ensureTempDir,
  generateAudioFilename,
  resolveSafeAudioPath,
  getContentType,
  saveAudioBuffer,
  cleanupExpiredAudio,
};
