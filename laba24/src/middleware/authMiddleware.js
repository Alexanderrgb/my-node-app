const jwt = require('jsonwebtoken');
const { ACCESS_SECRET } = require('../services/authService');

async function authMiddleware(ctx, next) {
  const authHeader = ctx.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    ctx.status = 401;
    ctx.body = { error: 'Unauthorized', status: 401 };
    return;
  }

  const token = authHeader.slice(7);
  try {
    ctx.user = jwt.verify(token, ACCESS_SECRET);
  } catch (err) {
    ctx.status = 401;
    if (err.name === 'TokenExpiredError') {
      ctx.body = { error: 'Token expired, please refresh', status: 401 };
    } else {
      ctx.body = { error: 'Invalid token', status: 401 };
    }
    return;
  }

  await next();
}

function requireRole(...roles) {
  return async (ctx, next) => {
    if (!ctx.user || !roles.includes(ctx.user.role)) {
      ctx.status = 403;
      ctx.body = { error: `Forbidden: ${roles.join(' or ')} role required`, status: 403 };
      return;
    }
    await next();
  };
}

module.exports = { authMiddleware, requireRole };
