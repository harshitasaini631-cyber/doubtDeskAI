const AppError = require('../utils/AppError');

/**
 * Custom in-memory rate limiter (no external library).
 * Fixed-window counter stored in a Map: key -> { count, resetAt }
 *
 * rateLimiter({ windowMs, max, message, keyGenerator })
 */
module.exports = function rateLimiter({
  windowMs = 60 * 1000,
  max = 100,
  message = 'Too many requests, please try again later.',
  keyGenerator = (req) => req.ip,
} = {}) {
  const hits = new Map();

  // Clean expired entries so memory does not grow forever
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) if (entry.resetAt <= now) hits.delete(key);
  }, windowMs).unref();

  return (req, res, next) => {
    const key = keyGenerator(req);
    const now = Date.now();

    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;

    res.set('X-RateLimit-Limit', String(max));
    res.set('X-RateLimit-Remaining', String(Math.max(0, max - entry.count)));
    res.set('X-RateLimit-Reset', String(Math.ceil(entry.resetAt / 1000)));

    if (entry.count > max) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.set('Retry-After', String(retryAfter));
      return next(new AppError(429, message, { retryAfterSeconds: retryAfter }));
    }
    next();
  };
};
