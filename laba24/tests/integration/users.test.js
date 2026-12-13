process.env.USE_MEMORY_DB = 'true';
process.env.NODE_ENV = 'test';

const request = require('supertest');
const { connectDB, closeDB, getDB } = require('../../src/db');
const { createApp } = require('../../src/app');

let server;
let adminToken;

beforeAll(async () => {
  await connectDB();
  const app = createApp();
  server = app.listen();

  const res = await request(server).post('/api/auth/register').send({
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'secret123',
    group_name: 'ББМО-01-23',
    role: 'admin',
  });
  adminToken = res.body.accessToken;
});

afterAll(async () => {
  await closeDB();
  server.close();
});

beforeEach(async () => {
  const db = getDB();
  await db.collection('users').deleteMany({ email: { $ne: 'admin@example.com' } });
});

describe('Users API Integration Tests', () => {
  test('POST /api/users creates user and returns X-Group header', async () => {
    const res = await request(server)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Петр Петров',
        email: 'petr@example.com',
        group_name: 'ББМО-01-23',
        age: 20,
        course: 2,
      });

    expect(res.status).toBe(201);
    expect(res.headers['x-group']).toBe('BBMO-01-23');
    expect(res.body.data.email).toBe('petr@example.com');
  });

  test('POST /api/users returns 400 on validation error', async () => {
    const res = await request(server)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'П', email: 'invalid' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
    expect(res.body.details.length).toBeGreaterThan(0);
  });

  test('POST /api/users returns 409 on duplicate email', async () => {
    await request(server)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Иван',
        email: 'dup@example.com',
        group_name: 'ББМО-01-23',
        age: 20,
      });

    const res = await request(server)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Иван 2',
        email: 'dup@example.com',
        group_name: 'ББМО-01-23',
        age: 21,
      });

    expect(res.status).toBe(409);
  });

  test('GET /api/users supports pagination, filtering, and sorting', async () => {
    await request(server)
      .post('/api/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Анна', email: 'anna@example.com', group_name: 'ББМО-02-23', age: 19, course: 1 });

    const res = await request(server).get('/api/users?page=1&limit=5&group_name=ББМО-02-23&sort=name');
    expect(res.status).toBe(200);
    expect(res.body.pagination.total).toBe(1);
    expect(res.body.data[0].name).toBe('Анна');
  });

  test('GET /api/users/999 returns 404', async () => {
    const res = await request(server).get('/api/users/999');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('User not found');
  });

  test('GET /api/users/stats returns aggregation', async () => {
    const res = await request(server).get('/api/users/stats');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('total');
    expect(res.body).toHaveProperty('averageAge');
    expect(res.body).toHaveProperty('byGroup');
  });

  test('GET /api/users/export returns CSV', async () => {
    const res = await request(server).get('/api/users/export');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
  });
});
