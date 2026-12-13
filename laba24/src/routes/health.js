const Router = require('@koa/router');
const { getDB } = require('../db');
const { register } = require('../middleware/metricsMiddleware');

const router = new Router();

router.get('/health', async (ctx) => {
  let dbStatus = 'disconnected';
  try {
    await getDB().command({ ping: 1 });
    dbStatus = 'connected';
  } catch {
    dbStatus = 'disconnected';
  }
  ctx.body = {
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    db: dbStatus,
  };
});

router.get('/ready', async (ctx) => {
  try {
    await getDB().command({ ping: 1 });
    ctx.body = { ready: true };
  } catch {
    ctx.status = 503;
    ctx.body = { ready: false };
  }
});

router.get('/metrics', async (ctx) => {
  ctx.set('Content-Type', register.contentType);
  ctx.body = await register.metrics();
});

module.exports = router;
