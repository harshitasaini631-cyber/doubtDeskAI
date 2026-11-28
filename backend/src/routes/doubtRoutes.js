const router = require('express').Router();
const c = require('../controllers/doubtController');
const { authenticate, authorize } = require('../middleware/auth');
const rateLimiter = require('../middleware/rateLimiter');

// AI calls cost money: 5 doubts / minute / user
const aiLimiter = rateLimiter({
  windowMs: 60 * 1000,
  max: 5,
  message: 'You are posting doubts too fast. Please wait a minute.',
  keyGenerator: (req) => String(req.user?._id || req.ip),
});

router.use(authenticate);

router.post('/', authorize('student'), aiLimiter, c.createDoubt);
router.get('/my', authorize('student'), c.myDoubts);
router.post('/:id/retry', authorize('student'), aiLimiter, c.retryAI);
router.get('/:id', c.getDoubt);

module.exports = router;
