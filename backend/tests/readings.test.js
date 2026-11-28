const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/config/db');

describe('Readings API', () => {
  let token;
  let userId;
  const testEmail = `readings_test_${Date.now()}@example.com`;
  const today = new Date().toISOString().split('T')[0];

  beforeAll(async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Readings Test User',
      email: testEmail,
      password: 'password123',
    });
    token = res.body.token;
    userId = res.body.user.id;
  });

  afterAll(async () => {
    await pool.query('DELETE FROM users WHERE email = $1', [testEmail]);
    await pool.end();
  });

  const authHeader = () => ({ Authorization: `Bearer ${token}` });

  describe('POST /api/readings', () => {
    it('creates a reading', async () => {
      const res = await request(app)
        .post('/api/readings')
        .set(authHeader())
        .send({ date: today, time_slot: 'morning_fasting', glucose_value: 95 });
      expect(res.status).toBe(201);
      expect(res.body.reading.glucose_value).toBe(95);
    });

    it('rejects duplicate slot on same day', async () => {
      const res = await request(app)
        .post('/api/readings')
        .set(authHeader())
        .send({ date: today, time_slot: 'morning_fasting', glucose_value: 100 });
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/already have/i);
    });

    it('rejects glucose value below 40', async () => {
      const res = await request(app)
        .post('/api/readings')
        .set(authHeader())
        .send({ date: today, time_slot: 'after_breakfast', glucose_value: 30 });
      expect(res.status).toBe(400);
    });

    it('rejects glucose value above 600', async () => {
      const res = await request(app)
        .post('/api/readings')
        .set(authHeader())
        .send({ date: today, time_slot: 'after_breakfast', glucose_value: 700 });
      expect(res.status).toBe(400);
    });

    it('rejects future dates', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const futureDate = tomorrow.toISOString().split('T')[0];

      const res = await request(app)
        .post('/api/readings')
        .set(authHeader())
        .send({ date: futureDate, time_slot: 'after_breakfast', glucose_value: 120 });
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/future/i);
    });

    it('requires authentication', async () => {
      const res = await request(app)
        .post('/api/readings')
        .send({ date: today, time_slot: 'after_lunch', glucose_value: 130 });
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/readings', () => {
    it('returns readings for authenticated user', async () => {
      const res = await request(app).get('/api/readings').set(authHeader());
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.readings)).toBe(true);
    });

    it('supports pagination', async () => {
      const res = await request(app).get('/api/readings?page=1&limit=5').set(authHeader());
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('pagination');
    });
  });

  describe('DELETE /api/readings/:id', () => {
    it('deletes a reading', async () => {
      const createRes = await request(app)
        .post('/api/readings')
        .set(authHeader())
        .send({ date: today, time_slot: 'after_dinner', glucose_value: 125 });
      const id = createRes.body.reading.id;

      const deleteRes = await request(app).delete(`/api/readings/${id}`).set(authHeader());
      expect(deleteRes.status).toBe(200);
    });

    it('returns 404 for non-existent reading', async () => {
      const res = await request(app).delete('/api/readings/999999').set(authHeader());
      expect(res.status).toBe(404);
    });
  });
});
