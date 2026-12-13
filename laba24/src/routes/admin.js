const Router = require('@koa/router');
const UserController = require('../controllers/userController');
const { authMiddleware, requireRole } = require('../middleware/authMiddleware');

const router = new Router({ prefix: '/api/admin' });

router.get('/users', authMiddleware, requireRole('admin'), UserController.list);

module.exports = router;
