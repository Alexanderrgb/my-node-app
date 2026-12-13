const logger = require('../utils/logger');

async function errorMiddleware(ctx, next) {
  ctx.set('X-Group', 'BBMO-01-23');
  try {
    await next();
    if (ctx.status === 404 && !ctx.body) {
      ctx.status = 404;
      ctx.body = { error: 'Not found', status: 404 };
    }
  } catch (err) {
    const status = err.status || (err.code === 11000 ? 409 : 500);
    const message =
      err.code === 11000
        ? 'Email already exists'
        : err.message || 'Internal server error';

    if (status >= 500) {
      logger.error('Unhandled error', { error: err.message, stack: err.stack });
    }

    ctx.status = status;
    ctx.body = {
      error: message,
      status,
      ...(err.details ? { details: err.details } : {}),
    };
  }
}

module.exports = errorMiddleware;
