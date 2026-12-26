const { findLanguage, findVoice } = require('../services/voicesData');

const MAX_TEXT_LENGTH = parseInt(process.env.MAX_TEXT_LENGTH, 10) || 1000;
const ALLOWED_FORMATS = ['mp3', 'webm', 'ogg', 'wav'];

function validateTtsRequest(req, res, next) {
  if (!req.is('application/json')) {
    return res.status(400).json({
      success: false,
      error: 'Content-Type must be application/json.',
      code: 'INVALID_CONTENT_TYPE',
    });
  }

  const { text, language, voice, rate = 1, pitch = 0, format = 'mp3' } = req.body || {};

  // Text validation
  if (typeof text !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Text field is required and must be a string.',
      code: 'INVALID_TEXT',
    });
  }

  const cleanedText = text.replace(/\u0000/g, '').trim();
  if (!cleanedText) {
    return res.status(400).json({
      success: false,
      error: 'Text cannot be empty. Please enter some text to convert to speech.',
      code: 'EMPTY_TEXT',
    });
  }

  if (cleanedText.length > MAX_TEXT_LENGTH) {
    return res.status(400).json({
      success: false,
      error: `Text exceeds the maximum allowed limit of ${MAX_TEXT_LENGTH} characters (received ${cleanedText.length}).`,
      code: 'TEXT_TOO_LONG',
    });
  }

  // Language validation
  if (!language || typeof language !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Language code is required (e.g., "en-US").',
      code: 'MISSING_LANGUAGE',
    });
  }

  const selectedLanguage = findLanguage(language);
  if (!selectedLanguage) {
    return res.status(400).json({
      success: false,
      error: `Unsupported language "${language}". Call GET /api/voices to see supported languages.`,
      code: 'INVALID_LANGUAGE',
    });
  }

  // Voice validation (and must belong to the selected language)
  if (!voice || typeof voice !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Voice identifier is required.',
      code: 'MISSING_VOICE',
    });
  }

  const selectedVoice = findVoice(voice);
  if (!selectedVoice) {
    return res.status(400).json({
      success: false,
      error: `Invalid voice "${voice}". Call GET /api/voices?language=${language} to see valid voices.`,
      code: 'INVALID_VOICE',
    });
  }

  if (selectedVoice.language !== selectedLanguage.code) {
    return res.status(400).json({
      success: false,
      error: `Voice "${selectedVoice.name}" does not belong to language "${selectedLanguage.name}" (${selectedLanguage.code}).`,
      code: 'VOICE_LANGUAGE_MISMATCH',
    });
  }

  // Speed & pitch validation
  const numericRate = Number(rate);
  if (Number.isNaN(numericRate) || numericRate < 0.5 || numericRate > 2.0) {
    return res.status(400).json({
      success: false,
      error: 'Speaking rate must be a number between 0.5 and 2.0.',
      code: 'INVALID_RATE',
    });
  }

  const numericPitch = Number(pitch);
  if (Number.isNaN(numericPitch) || numericPitch < -10 || numericPitch > 10) {
    return res.status(400).json({
      success: false,
      error: 'Pitch must be a number between -10 and 10.',
      code: 'INVALID_PITCH',
    });
  }

  // Format validation
  const normalizedFormat = String(format).toLowerCase();
  if (!ALLOWED_FORMATS.includes(normalizedFormat)) {
    return res.status(400).json({
      success: false,
      error: `Unsupported audio format "${format}". Allowed formats: ${ALLOWED_FORMATS.join(', ')}.`,
      code: 'INVALID_FORMAT',
    });
  }

  // Attach sanitized payload for controller
  req.ttsPayload = {
    text: cleanedText,
    language: selectedLanguage,
    voice: selectedVoice,
    rate: numericRate,
    pitch: numericPitch,
    format: normalizedFormat,
  };

  next();
}

module.exports = {
  validateTtsRequest,
  MAX_TEXT_LENGTH,
};
