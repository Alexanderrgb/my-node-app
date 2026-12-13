const Router = require('@koa/router');
const AuthController = require('../controllers/authController');
const { validate, registerSchema, loginSchema } = require('../middleware/validationMiddleware');

const router = new Router({ prefix: '/api/auth' });

router.post('/register', validate(registerSchema), AuthController.register);
router.post('/login', validate(loginSchema), AuthController.login);
router.post('/refresh', AuthController.refresh);
router.post('/logout', AuthController.logout);

module.exports = router;
