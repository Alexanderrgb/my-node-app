const logger = require('../utils/logger');

async function loggerMiddleware(ctx, next) {
  const start = Date.now();
  await next();
  const ms = Date.now() - start;
  logger.info('HTTP Request', {
    method: ctx.method,
    url: ctx.url,
    status: ctx.status,
    durationMs: ms,
  });
}

module.exports = loggerMiddleware;
