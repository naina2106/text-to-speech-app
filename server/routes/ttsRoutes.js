const express = require('express');
const {
  getHealth,
  listLanguages,
  listVoices,
  generateSpeech,
  downloadAudioFile,
} = require('../controllers/ttsController');
const { validateTtsRequest } = require('../middleware/validateRequest');
const { ttsRateLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.get('/health', getHealth);
router.get('/languages', listLanguages);
router.get('/voices', listVoices);
router.post('/tts', ttsRateLimiter, validateTtsRequest, generateSpeech);
router.get('/audio/:filename/download', downloadAudioFile);

module.exports = router;
