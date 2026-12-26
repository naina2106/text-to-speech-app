const rateLimit = require('express-rate-limit');

const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000;
const maxRequests = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 30;

const ttsRateLimiter = rateLimit({
  windowMs,
  max: maxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: `Too many speech generation requests. Please wait a few minutes and try again (limit: ${maxRequests} per ${Math.round(windowMs / 60000)} minutes).`,
    code: 'RATE_LIMIT_EXCEEDED',
  },
});

module.exports = {
  ttsRateLimiter,
};
