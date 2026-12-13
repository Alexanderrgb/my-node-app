const client = require('prom-client');

const register = new client.Registry();
client.collectDefaultMetrics({ register });

const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'path', 'status'],
  registers: [register],
});

async function metricsMiddleware(ctx, next) {
  await next();
  const path = ctx._matchedRoute || ctx.path;
  httpRequestsTotal.inc({
    method: ctx.method,
    path,
    status: String(ctx.status),
  });
}

module.exports = { metricsMiddleware, register };
