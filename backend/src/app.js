const express = require('express');
const rateLimiter = require('./middleware/rateLimiter');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Render/Railway/Heroku sit behind a proxy: needed so req.ip (used by the rate limiter) is the real client IP
app.set('trust proxy', 1);

app.use(express.json({ limit: '10kb' }));

// CORS: CLIENT_URL can be a comma separated list, e.g. "http://localhost:5173,https://doubtdesk.vercel.app"
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Vary', 'Origin');
  }
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Global custom rate limiter: 100 requests / minute / IP
app.use(rateLimiter({ windowMs: 60 * 1000, max: 100 }));

app.get('/', (req, res) => res.json({ success: true, message: 'DoubtDesk API', docs: 'See /api/health' }));
app.get('/api/health', (req, res) => res.json({ success: true, message: 'DoubtDesk API is up' }));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/doubts', require('./routes/doubtRoutes'));
app.use('/api/answers', require('./routes/answerRoutes'));
app.use('/api/bookmarks', require('./routes/bookmarkRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
