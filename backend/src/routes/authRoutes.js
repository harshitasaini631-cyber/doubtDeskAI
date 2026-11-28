const router = require('express').Router();
const c = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const rateLimiter = require('../middleware/rateLimiter');

// Strict limiter on auth endpoints: 20 attempts / 15 min / IP
const authLimiter = rateLimiter({ windowMs: 15 * 60 * 1000, max: 20, message: 'Too many auth attempts, try again in a few minutes.' });

router.post('/register', authLimiter, c.register);
router.post('/login', authLimiter, c.login);
router.post('/refresh', c.refresh);
router.post('/logout', authenticate, c.logout);
router.get('/me', authenticate, c.me);

module.exports = router;
