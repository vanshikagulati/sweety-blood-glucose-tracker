import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockPrisma, resetMockDb } from './helpers/mockPrisma.js';

vi.mock('../src/config/prisma.js', () => ({
  default: mockPrisma,
  prisma: mockPrisma,
}));

const { default: app } = await import('../src/app.js');

function getOffsetDate(daysDelta) {
  const date = new Date();
  date.setDate(date.getDate() + daysDelta);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

async function registerAndGetAuth(overrides = {}) {
  const payload = {
    name: overrides.name || 'Alice Care',
    email: overrides.email || 'alice@sweety.app',
    password: overrides.password || 'Secret@123',
  };
  const res = await request(app).post('/api/auth/register').send(payload);
  return res;
}

describe('Sweety API Integration Tests', () => {
  beforeEach(() => {
    resetMockDb();
    vi.clearAllMocks();
  });

  describe('Authentication', () => {
    it('registers a new user, hashes password, and returns JWT + sanitized user', async () => {
      const res = await registerAndGetAuth();

      expect(res.status).toBe(201);
      expect(res.body.token).toBeTypeOf('string');
      expect(res.body.user).toMatchObject({
        name: 'Alice Care',
        email: 'alice@sweety.app',
      });
      expect(res.body.user.passwordHash).toBeUndefined();
    });

    it('rejects duplicate email registration with 409', async () => {
      await registerAndGetAuth();
      const dup = await registerAndGetAuth();

      expect(dup.status).toBe(409);
      expect(dup.body.message).toMatch(/already exists/i);
    });

    it('rejects short/invalid password on registration', async () => {
      const res = await registerAndGetAuth({ password: '123' });

      expect(res.status).toBe(400);
      expect(res.body.errors.password).toBe('Password must be at least 6 characters long.');
    });

    it('logs in with valid credentials and rejects invalid password', async () => {
      await registerAndGetAuth();

      const badLogin = await request(app).post('/api/auth/login').send({
        email: 'alice@sweety.app',
        password: 'WrongPassword!',
      });
      expect(badLogin.status).toBe(401);
      expect(badLogin.body.message).toBe('Invalid email or password.');

      const goodLogin = await request(app).post('/api/auth/login').send({
        email: 'alice@sweety.app',
        password: 'Secret@123',
      });
      expect(goodLogin.status).toBe(200);
      expect(goodLogin.body.token).toBeTypeOf('string');
      expect(goodLogin.body.user.email).toBe('alice@sweety.app');
    });

    it('protects /api/auth/me and /api/readings when unauthenticated and supports logout', async () => {
      const unauthMe = await request(app).get('/api/auth/me');
      expect(unauthMe.status).toBe(401);

      const unauthReadings = await request(app).get('/api/readings');
      expect(unauthReadings.status).toBe(401);

      const reg = await registerAndGetAuth();
      const token = reg.body.token;

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);
      expect(meRes.status).toBe(200);
      expect(meRes.body.user.email).toBe('alice@sweety.app');

      const logoutRes = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${token}`);
      expect(logoutRes.status).toBe(200);
    });
  });

  describe('Readings CRUD & Validation', () => {
    it('validates missing value, decimal value, min 40, max 600, and future dates', async () => {
      const reg = await registerAndGetAuth();
      const token = reg.body.token;
      const today = getOffsetDate(0);
      const tomorrow = getOffsetDate(1);

      const missingVal = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ slot: 'MORNING_FASTING', readingDate: today });
      expect(missingVal.status).toBe(400);
      expect(missingVal.body.errors.value).toBe('Glucose value is required.');

      const decimalVal = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ value: 110.5, slot: 'MORNING_FASTING', readingDate: today });
      expect(decimalVal.status).toBe(400);
      expect(decimalVal.body.errors.value).toBe('Glucose value must be a whole number.');

      const lowVal = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ value: 39, slot: 'MORNING_FASTING', readingDate: today });
      expect(lowVal.status).toBe(400);
      expect(lowVal.body.errors.value).toBe('Glucose value must be at least 40 mg/dl.');

      const highVal = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ value: 601, slot: 'MORNING_FASTING', readingDate: today });
      expect(highVal.status).toBe(400);
      expect(highVal.body.errors.value).toBe('Glucose value cannot exceed 600 mg/dl.');

      const futureDate = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ value: 105, slot: 'MORNING_FASTING', readingDate: tomorrow });
      expect(futureDate.status).toBe(400);
      expect(futureDate.body.errors.readingDate).toBe('Future dates are not allowed.');
    });

    it('enforces one reading per slot per day and max 4 readings per day', async () => {
      const reg = await registerAndGetAuth();
      const token = reg.body.token;
      const today = getOffsetDate(0);

      const first = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ value: 94, slot: 'MORNING_FASTING', readingDate: today });
      expect(first.status).toBe(201);

      const dupSlot = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ value: 99, slot: 'MORNING_FASTING', readingDate: today });
      expect(dupSlot.status).toBe(409);
      expect(dupSlot.body.errors.slot).toBe(
        'A reading for this slot already exists on the selected date.'
      );

      // Fill remaining 3 slots
      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ value: 128, slot: 'AFTER_BREAKFAST', readingDate: today });
      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ value: 136, slot: 'AFTER_LUNCH', readingDate: today });
      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ value: 121, slot: 'AFTER_DINNER', readingDate: today });

      // Verify exact 4-reading limit branch
      mockPrisma.reading.findMany.mockResolvedValueOnce([
        { id: 'r1', slot: 'AFTER_BREAKFAST' },
        { id: 'r2', slot: 'AFTER_LUNCH' },
        { id: 'r3', slot: 'AFTER_DINNER' },
        { id: 'r4', slot: 'OTHER' },
      ]);
      const limitHit = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ value: 115, slot: 'MORNING_FASTING', readingDate: today });
      expect(limitHit.status).toBe(400);
      expect(limitHit.body.message).toBe(
        'Maximum of 4 readings per day has been reached for this date.'
      );
    });

    it('supports full Reading CRUD and enforces strict user data isolation', async () => {
      const userA = await registerAndGetAuth({ name: 'User A', email: 'a@sweety.app' });
      const userB = await registerAndGetAuth({ name: 'User B', email: 'b@sweety.app' });
      const tokenA = userA.body.token;
      const tokenB = userB.body.token;
      const today = getOffsetDate(0);

      const created = await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({
          value: 118,
          slot: 'AFTER_LUNCH',
          readingDate: today,
          notes: 'Salad bowl',
        });
      expect(created.status).toBe(201);
      const readingId = created.body.reading.id;

      // User B cannot view, edit, or delete User A's reading
      const getOther = await request(app)
        .get(`/api/readings/${readingId}`)
        .set('Authorization', `Bearer ${tokenB}`);
      expect(getOther.status).toBe(403);

      const putOther = await request(app)
        .put(`/api/readings/${readingId}`)
        .set('Authorization', `Bearer ${tokenB}`)
        .send({ value: 150 });
      expect(putOther.status).toBe(403);

      const delOther = await request(app)
        .delete(`/api/readings/${readingId}`)
        .set('Authorization', `Bearer ${tokenB}`);
      expect(delOther.status).toBe(403);

      const listB = await request(app)
        .get('/api/readings')
        .set('Authorization', `Bearer ${tokenB}`);
      expect(listB.status).toBe(200);
      expect(listB.body.readings).toHaveLength(0);

      // User A updates and deletes their reading
      const updated = await request(app)
        .put(`/api/readings/${readingId}`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ value: 125, notes: 'Updated note' });
      expect(updated.status).toBe(200);
      expect(updated.body.reading.value).toBe(125);
      expect(updated.body.reading.notes).toBe('Updated note');

      const deleted = await request(app)
        .delete(`/api/readings/${readingId}`)
        .set('Authorization', `Bearer ${tokenA}`);
      expect(deleted.status).toBe(200);

      const afterDelete = await request(app)
        .get(`/api/readings/${readingId}`)
        .set('Authorization', `Bearer ${tokenA}`);
      expect(afterDelete.status).toBe(404);
    });
  });

  describe('Reports & Empty States', () => {
    it('computes Daily, Month-to-Date, and Previous Month reports with 1-decimal average', async () => {
      const reg = await registerAndGetAuth();
      const token = reg.body.token;

      // Use fixed historical dates in 2026-10 and 2026-11 so test is deterministic
      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ value: 90, slot: 'MORNING_FASTING', readingDate: '2026-10-15' });
      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ value: 141, slot: 'AFTER_LUNCH', readingDate: '2026-10-28' });

      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ value: 100, slot: 'MORNING_FASTING', readingDate: '2026-11-01' });
      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ value: 130, slot: 'AFTER_BREAKFAST', readingDate: '2026-11-10' });
      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ value: 131, slot: 'AFTER_LUNCH', readingDate: '2026-11-10' });
      // Later in November (should be excluded from MTD when date=2026-11-10)
      await request(app)
        .post('/api/readings')
        .set('Authorization', `Bearer ${token}`)
        .send({ value: 210, slot: 'AFTER_DINNER', readingDate: '2026-11-20' });

      const dailyRes = await request(app)
        .get('/api/reports/daily?date=2026-11-10')
        .set('Authorization', `Bearer ${token}`);
      expect(dailyRes.status).toBe(200);
      expect(dailyRes.body).toMatchObject({
        date: '2026-11-10',
        highest: 131,
        lowest: 130,
        average: 130.5,
        count: 2,
        empty: false,
      });
      expect(dailyRes.body.readings).toHaveLength(2);

      const mtdRes = await request(app)
        .get('/api/reports/month-to-date?date=2026-11-10')
        .set('Authorization', `Bearer ${token}`);
      expect(mtdRes.status).toBe(200);
      expect(mtdRes.body).toMatchObject({
        startDate: '2026-11-01',
        endDate: '2026-11-10',
        highest: 131,
        lowest: 100,
        average: 120.3, // (100 + 130 + 131) / 3 = 120.333 -> 120.3
        count: 3,
        empty: false,
      });

      const prevMonthRes = await request(app)
        .get('/api/reports/monthly?date=2026-11-10')
        .set('Authorization', `Bearer ${token}`);
      expect(prevMonthRes.status).toBe(200);
      expect(prevMonthRes.body).toMatchObject({
        month: '2026-10',
        startDate: '2026-10-01',
        endDate: '2026-10-31',
        highest: 141,
        lowest: 90,
        average: 115.5,
        count: 2,
        empty: false,
      });
    });

    it('returns friendly empty states for all three reports when user has no readings', async () => {
      const reg = await registerAndGetAuth();
      const token = reg.body.token;

      const dailyEmpty = await request(app)
        .get('/api/reports/daily?date=2026-11-10')
        .set('Authorization', `Bearer ${token}`);
      expect(dailyEmpty.status).toBe(200);
      expect(dailyEmpty.body).toMatchObject({
        highest: null,
        lowest: null,
        average: null,
        count: 0,
        empty: true,
      });
      expect(dailyEmpty.body.emptyMessage).toMatch(/No glucose readings/i);

      const mtdEmpty = await request(app)
        .get('/api/reports/month-to-date?date=2026-11-10')
        .set('Authorization', `Bearer ${token}`);
      expect(mtdEmpty.status).toBe(200);
      expect(mtdEmpty.body.count).toBe(0);
      expect(mtdEmpty.body.empty).toBe(true);

      const monthlyEmpty = await request(app)
        .get('/api/reports/monthly?date=2026-11-10')
        .set('Authorization', `Bearer ${token}`);
      expect(monthlyEmpty.status).toBe(200);
      expect(monthlyEmpty.body.count).toBe(0);
      expect(monthlyEmpty.body.empty).toBe(true);
    });
  });
});
