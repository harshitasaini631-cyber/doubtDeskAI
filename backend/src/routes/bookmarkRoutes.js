const router = require('express').Router();
const c = require('../controllers/bookmarkController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', c.list);
router.post('/:answerId', c.add);
router.delete('/:answerId', c.remove);

module.exports = router;
