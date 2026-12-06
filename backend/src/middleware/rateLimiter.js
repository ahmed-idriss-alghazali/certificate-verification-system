const rateLimit = require('express-rate-limit');

/**
 * Rate limiter for public verification routes
 * 20 requests per minute per IP
 */
const verifyLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60 * 1000, // 1 minute
  max: parseInt(process.env.RATE_LIMIT_MAX) || 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many verification requests. Please wait a minute before trying again.',
    retryAfter: 60,
  },
  keyGenerator: (req) => req.ip,
});

/**
 * General API rate limiter (more lenient)
 * 200 requests per minute per IP
 */
const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please slow down.' },
});

module.exports = { verifyLimiter, generalLimiter };
