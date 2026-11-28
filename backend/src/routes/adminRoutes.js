const router = require('express').Router();
const c = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('admin'));

router.get('/reports/top-topics', c.topTopics);
router.get('/users', c.listUsers);
router.patch('/users/:id/role', c.updateRole);

module.exports = router;
