const Router = require('@koa/router');
const multer = require('@koa/multer');
const UserController = require('../controllers/userController');
const { authMiddleware } = require('../middleware/authMiddleware');
const {
  validate,
  createUserSchema,
  updateUserSchema,
  queryUsersSchema,
} = require('../middleware/validationMiddleware');

const router = new Router({ prefix: '/api/users' });
const upload = multer({ dest: 'uploads/' });

router.get('/', validate(queryUsersSchema, 'query'), UserController.list);
router.get('/search', UserController.search);
router.get('/stats', UserController.stats);
router.get('/export', UserController.exportUsers);
router.post('/import', authMiddleware, UserController.importUsers);
router.get('/:id', UserController.getOne);
router.post('/', authMiddleware, validate(createUserSchema), UserController.create);
router.put('/:id', authMiddleware, validate(updateUserSchema), UserController.update);
router.delete('/:id', authMiddleware, UserController.remove);
router.post('/:id/avatar', authMiddleware, upload.single('avatar'), UserController.uploadAvatar);

module.exports = router;
