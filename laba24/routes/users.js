const Router = require('@koa/router');
const controller = require('../controllers/users');

const router = new Router({ prefix: '/api/users' });

router.get('/', controller.getAll);
router.get('/:id', controller.getOne);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);

module.exports = router;