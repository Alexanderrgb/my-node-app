require('dotenv').config();
const http = require('http');
const Koa = require('koa');
const bodyParser = require('koa-bodyparser');
const helmet = require('koa-helmet');
const cors = require('@koa/cors');
const ratelimit = require('koa-ratelimit');

const { connectDB } = require('./db');
const logger = require('./utils/logger');
const { initWebSocket } = require('./utils/ws');
const { setupSwagger } = require('./utils/swagger');
const errorMiddleware = require('./middleware/errorMiddleware');
const loggerMiddleware = require('./middleware/loggerMiddleware');
const dbMiddleware = require('./middleware/dbMiddleware');
const { metricsMiddleware } = require('./middleware/metricsMiddleware');

const usersRouter = require('./routes/users');
const authRouter = require('./routes/auth');
const adminRouter = require('./routes/admin');
const healthRouter = require('./routes/health');

function createApp() {
  const app = new Koa();

  app.use(errorMiddleware);
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(
    cors({
      origin: (ctx) => {
        const allowed = (process.env.CORS_ORIGIN || '*').split(',');
        const origin = ctx.get('Origin');
        if (allowed.includes('*') || allowed.includes(origin)) {
          return origin || '*';
        }
        return false;
      },
    })
  );

  const rateLimitDb = new Map();
  app.use(
    ratelimit({
      driver: 'memory',
      db: rateLimitDb,
      duration: 60000,
      max: Number(process.env.RATE_LIMIT_MAX || 100),
      id: (ctx) => ctx.ip,
      errorMessage: 'Too many requests, please try again later.',
    })
  );

  app.use(loggerMiddleware);
  app.use(metricsMiddleware);
  app.use(bodyParser());
  app.use(dbMiddleware);

  setupSwagger(app);

  app.use(healthRouter.routes()).use(healthRouter.allowedMethods());
  app.use(authRouter.routes()).use(authRouter.allowedMethods());
  app.use(usersRouter.routes()).use(usersRouter.allowedMethods());
  app.use(adminRouter.routes()).use(adminRouter.allowedMethods());

  return app;
}

async function startServer(port = process.env.PORT || 3000) {
  await connectDB();
  logger.info('[INFO] MongoDB подключена');

  const app = createApp();
  const server = http.createServer(app.callback());
  initWebSocket(server);

  return new Promise((resolve) => {
    server.listen(port, () => {
      logger.info(`[INFO] Koa-сервер на порту ${port}`);
      logger.info('[INFO] Группа: ББМО-01-23');
      logger.info(`[INFO] Swagger: http://localhost:${port}/api-docs`);
      logger.info(`[INFO] Metrics: http://localhost:${port}/metrics`);
      logger.info(`[INFO] Health: http://localhost:${port}/health`);
      resolve({ app, server });
    });
  });
}

if (require.main === module) {
  startServer().catch((err) => {
    logger.error('Failed to start server', { error: err.message });
    process.exit(1);
  });
}

module.exports = { createApp, startServer };
