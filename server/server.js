const path = require('path');
const dotenv = require('dotenv');

// Load root .env first, then allow server/.env to override if present
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });
dotenv.config({ path: path.resolve(__dirname, '.env'), override: true });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const ttsRoutes = require('./routes/ttsRoutes');
const { serveAudioFile } = require('./controllers/ttsController');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { ensureTempDir, cleanupExpiredAudio } = require('./utils/tempAudio');
const { getProviderInfo } = require('./services/ttsService');
const logger = require('./utils/logger');

const app = express();
const PORT = parseInt(process.env.PORT, 10) || 5002;
const AUDIO_TTL_MINUTES = parseInt(process.env.AUDIO_TTL_MINUTES, 10) || 30;

// Ensure temp directory exists on startup
ensureTempDir();

// Security headers (allow cross-origin media playback for the React dev server)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS configuration
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5175')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (Postman, curl, server-to-server)
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      const corsErr = new Error(`Origin ${origin} is not allowed by CORS policy.`);
      corsErr.statusCode = 403;
      corsErr.code = 'CORS_FORBIDDEN';
      return callback(corsErr);
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Range'],
  })
);

// Body parser with strict size limit
app.use(express.json({ limit: '100kb' }));

// Minimal request logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    logger.info(`${req.method} ${req.originalUrl} ${res.statusCode} (${Date.now() - start}ms)`);
  });
  next();
});

// Root route
app.get('/', (req, res) => {
  res.json({
    name: 'Text-to-Speech API',
    status: 'running',
    endpoints: {
      health: 'GET /api/health',
      languages: 'GET /api/languages',
      voices: 'GET /api/voices',
      synthesize: 'POST /api/tts',
      streamAudio: 'GET /audio/:filename',
      downloadAudio: 'GET /api/audio/:filename/download',
    },
  });
});

// API routes
app.use('/api', ttsRoutes);

// Direct audio streaming route matching POST /api/tts response { audioUrl: "/audio/..." }
app.get('/audio/:filename', serveAudioFile);

// Error handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

// Periodic cleanup of expired temporary audio files
const cleanupInterval = setInterval(() => {
  cleanupExpiredAudio(AUDIO_TTL_MINUTES);
}, 5 * 60 * 1000);
if (cleanupInterval.unref) cleanupInterval.unref();

const server = app.listen(PORT, () => {
  const provider = getProviderInfo();
  logger.info(`Text-to-Speech backend running on http://localhost:${PORT}`);
  logger.info(`Active TTS provider: ${provider.label}`);
});

module.exports = { app, server };
