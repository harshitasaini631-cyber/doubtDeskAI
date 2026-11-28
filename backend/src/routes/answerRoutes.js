const router = require('express').Router();
const c = require('../controllers/answerController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('teacher', 'admin'));

router.get('/', c.listAnswers);
router.patch('/:id/verify', c.verify);
router.patch('/:id/correct', c.correct);

module.exports = router;
