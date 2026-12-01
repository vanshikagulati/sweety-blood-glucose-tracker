import crypto from 'node:crypto';
import { vi } from 'vitest';

const store = {
  users: [],
  readings: [],
};

export function resetMockDb() {
  store.users = [];
  store.readings = [];
}

function applySelect(record, select) {
  if (!select) return { ...record };
  const result = {};
  for (const [key, enabled] of Object.entries(select)) {
    if (enabled) result[key] = record[key];
  }
  return result;
}

function matchesReadingWhere(reading, where = {}) {
  if (where.id !== undefined && reading.id !== where.id) return false;
  if (where.userId !== undefined && reading.userId !== where.userId) return false;
  if (where.slot !== undefined && reading.slot !== where.slot) return false;
  if (where.NOT?.id !== undefined && reading.id === where.NOT.id) return false;

  if (where.readingDate !== undefined) {
    const rTime = reading.readingDate.getTime();
    if (where.readingDate instanceof Date) {
      if (rTime !== where.readingDate.getTime()) return false;
    } else if (typeof where.readingDate === 'object') {
      if (where.readingDate.gte && rTime < where.readingDate.gte.getTime()) return false;
      if (where.readingDate.lte && rTime > where.readingDate.lte.getTime()) return false;
    }
  }
  return true;
}

export const mockPrisma = {
  user: {
    findUnique: vi.fn(async ({ where, select }) => {
      const found = store.users.find((u) =>
        where.id ? u.id === where.id : u.email === where.email
      );
      return found ? applySelect(found, select) : null;
    }),
    create: vi.fn(async ({ data }) => {
      if (store.users.some((u) => u.email === data.email)) {
        const err = new Error('Unique constraint failed');
        err.code = 'P2002';
        throw err;
      }
      const now = new Date();
      const user = {
        id: crypto.randomUUID(),
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        createdAt: now,
        updatedAt: now,
      };
      store.users.push(user);
      return { ...user };
    }),
  },
  reading: {
    findMany: vi.fn(async ({ where, orderBy } = {}) => {
      let rows = store.readings.filter((r) => matchesReadingWhere(r, where));
      if (Array.isArray(orderBy) && orderBy.length > 0) {
        const primary = orderBy[0];
        if (primary.readingDate) {
          const dir = primary.readingDate === 'desc' ? -1 : 1;
          rows = [...rows].sort((a, b) => (a.readingDate - b.readingDate) * dir);
        }
      }
      return rows.map((r) => ({ ...r }));
    }),
    findUnique: vi.fn(async ({ where }) => {
      const found = store.readings.find((r) => r.id === where.id);
      return found ? { ...found } : null;
    }),
    create: vi.fn(async ({ data }) => {
      const duplicate = store.readings.find(
        (r) =>
          r.userId === data.userId &&
          r.readingDate.getTime() === data.readingDate.getTime() &&
          r.slot === data.slot
      );
      if (duplicate) {
        const err = new Error('Unique constraint failed');
        err.code = 'P2002';
        throw err;
      }
      const now = new Date();
      const reading = {
        id: crypto.randomUUID(),
        userId: data.userId,
        value: data.value,
        slot: data.slot,
        readingDate: data.readingDate,
        notes: data.notes ?? null,
        createdAt: now,
        updatedAt: now,
      };
      store.readings.push(reading);
      return { ...reading };
    }),
    update: vi.fn(async ({ where, data }) => {
      const idx = store.readings.findIndex((r) => r.id === where.id);
      if (idx === -1) {
        const err = new Error('Record not found');
        err.code = 'P2025';
        throw err;
      }
      const updated = {
        ...store.readings[idx],
        ...data,
        updatedAt: new Date(),
      };
      store.readings[idx] = updated;
      return { ...updated };
    }),
    delete: vi.fn(async ({ where }) => {
      const idx = store.readings.findIndex((r) => r.id === where.id);
      if (idx === -1) {
        const err = new Error('Record not found');
        err.code = 'P2025';
        throw err;
      }
      const [removed] = store.readings.splice(idx, 1);
      return { ...removed };
    }),
  },
  $disconnect: vi.fn(async () => {}),
};
