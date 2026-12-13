process.env.USE_MEMORY_DB = 'true';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const { connectDB, closeDB } = require('../../src/db');
const { createApp } = require('../../src/app');

let server;

beforeAll(async () => {
  await connectDB();
  const app = createApp();
  server = app.listen();
});

afterAll(async () => {
  await closeDB();
  server.close();
});

describe('Auth & Security E2E Tests', () => {
  let userToken;
  let refreshToken;

  test('Register, login, refresh, and logout flow', async () => {
    const reg = await request(server).post('/api/auth/register').send({
      name: 'E2E User',
      email: 'e2e@example.com',
      password: 'password123',
      group_name: 'ББМО-01-23',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.accessToken).toBeDefined();

    const login = await request(server).post('/api/auth/login').send({
      email: 'e2e@example.com',
      password: 'password123',
    });
    expect(login.status).toBe(200);
    userToken = login.body.accessToken;
    refreshToken = login.body.refreshToken;

    const refreshed = await request(server).post('/api/auth/refresh').send({ refreshToken });
    expect(refreshed.status).toBe(200);
    expect(refreshed.body.accessToken).toBeDefined();

    const logout = await request(server)
      .post('/api/auth/logout')
      .send({ refreshToken: refreshed.body.refreshToken });
    expect(logout.status).toBe(200);
  });

  test('Protected route returns 401 without token', async () => {
    const res = await request(server).post('/api/users').send({ name: 'Test' });
    expect(res.status).toBe(401);
  });

  test('Admin route returns 403 for regular user', async () => {
    const res = await request(server)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(403);
  });

  test('GET /health and GET /metrics work', async () => {
    const health = await request(server).get('/health');
    expect(health.status).toBe(200);
    expect(health.body.status).toBe('ok');
    expect(health.body.db).toBe('connected');

    const metrics = await request(server).get('/metrics');
    expect(metrics.status).toBe(200);
    expect(metrics.text).toContain('http_requests_total');
  });
});
