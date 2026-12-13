import { beforeAll, afterAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../src/app.js';
import User from '../src/models/User.js';
import Habit from '../src/models/Habit.js';
import HabitLog from '../src/models/HabitLog.js';

let mongo;
let token;
let userId;
let habitId;
const credentials = { name: 'Prabhav', email: 'prabhav@example.com', password: 'strongpass123' };

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret-that-is-long-enough';
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Promise.all([User.init(), Habit.init(), HabitLog.init()]);
}, 120000);
afterAll(async () => { await mongoose.disconnect(); if (mongo) await mongo.stop(); });
beforeEach(async () => { await Promise.all(Object.values(mongoose.connection.collections).map((collection) => collection.deleteMany({}))); token = undefined; userId = undefined; habitId = undefined; });

async function registerUser(data = credentials) {
  const response = await request(app).post('/api/auth/register').send(data);
  if (response.status === 201) { token = response.body.data.token; userId = response.body.data.user.id; }
  return response;
}
async function createHabit(name = 'Read') {
  const response = await request(app).post('/api/habits').set('Authorization', `Bearer ${token}`).send({ name });
  habitId = response.body.data?._id;
  return response;
}

describe('API workflows', () => {
  it('reports API health', async () => expect((await request(app).get('/api/health')).body.data.status).toBe('ok'));
  it('registers and returns a token and public user', async () => { const r = await registerUser(); expect(r.status).toBe(201); expect(r.body.data.token).toBeTruthy(); expect(r.body.data.user.email).toBe(credentials.email); expect(r.body.data.user.passwordHash).toBeUndefined(); });
  it('rejects invalid registration fields', async () => { const r = await request(app).post('/api/auth/register').send({ name: '', email: 'bad', password: 'short' }); expect(r.status).toBe(400); expect(r.body.success).toBe(false); });
  it('rejects duplicate email', async () => { await registerUser(); const r = await request(app).post('/api/auth/register').send(credentials); expect(r.status).toBe(409); });
  it('logs in with valid credentials', async () => { await registerUser(); const r = await request(app).post('/api/auth/login').send({ email: credentials.email, password: credentials.password }); expect(r.status).toBe(200); expect(r.body.data.token).toBeTruthy(); });
  it('rejects incorrect password', async () => { await registerUser(); const r = await request(app).post('/api/auth/login').send({ email: credentials.email, password: 'incorrect-pass' }); expect(r.status).toBe(401); });
  it('restores the signed-in user', async () => { await registerUser(); const r = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`); expect(r.body.data.user.id).toBe(userId); });
  it('requires authentication for habits', async () => expect((await request(app).get('/api/habits')).status).toBe(401));
  it('creates a habit after authentication', async () => { await registerUser(); const r = await createHabit(); expect(r.status).toBe(201); expect(r.body.data.name).toBe('Read'); });
  it('validates a habit name', async () => { await registerUser(); const r = await request(app).post('/api/habits').set('Authorization', `Bearer ${token}`).send({ name: '  ' }); expect(r.status).toBe(400); });
  it('lists habits with check-in and streak fields', async () => { await registerUser(); await createHabit(); const r = await request(app).get('/api/habits').set('Authorization', `Bearer ${token}`); expect(r.body.data[0]).toMatchObject({ doneToday: false, currentStreak: 0, longestStreak: 0 }); });
  it('updates an owned habit', async () => { await registerUser(); await createHabit(); const r = await request(app).put(`/api/habits/${habitId}`).set('Authorization', `Bearer ${token}`).send({ name: 'Read books' }); expect(r.body.data.name).toBe('Read books'); });
  it('returns a useful error when an updated habit name is blank', async () => { await registerUser(); await createHabit(); const r = await request(app).put(`/api/habits/${habitId}`).set('Authorization', `Bearer ${token}`).send({ name: '   ' }); expect(r.status).toBe(400); expect(r.body.errors[0].message).toBe('Habit name cannot be empty.'); });
  it('returns 400 for a malformed ObjectId', async () => { await registerUser(); const r = await request(app).put('/api/habits/not-an-id').set('Authorization', `Bearer ${token}`).send({ name: 'Test' }); expect(r.status).toBe(400); });
  it('does not reveal another user\'s habit', async () => { await registerUser(); await createHabit(); const ownToken = token; await registerUser({ name: 'Other', email: 'other@example.com', password: 'strongpass123' }); const r = await request(app).delete(`/api/habits/${habitId}`).set('Authorization', `Bearer ${token}`); expect(r.status).toBe(404); token = ownToken; });
  it('ignores attempts to reassign a habit owner during update', async () => { await registerUser(); await createHabit(); const ownerToken = token; const ownerId = userId; await registerUser({ name: 'Other', email: 'other@example.com', password: 'strongpass123' }); const otherToken = token; const update = await request(app).put(`/api/habits/${habitId}`).set('Authorization', `Bearer ${ownerToken}`).send({ name: 'Read daily', user: userId }); expect(update.body.data.user.toString()).toBe(ownerId); const otherAccess = await request(app).delete(`/api/habits/${habitId}`).set('Authorization', `Bearer ${otherToken}`); expect(otherAccess.status).toBe(404); });
  it('checks in once per day and rejects a duplicate', async () => { await registerUser(); await createHabit(); const url = `/api/habits/${habitId}/logs`; const first = await request(app).post(url).set('Authorization', `Bearer ${token}`); const second = await request(app).post(url).set('Authorization', `Bearer ${token}`); expect(first.status).toBe(201); expect(second.status).toBe(409); });
  it('marks today complete in the habit list', async () => { await registerUser(); await createHabit(); await request(app).post(`/api/habits/${habitId}/logs`).set('Authorization', `Bearer ${token}`); const r = await request(app).get('/api/habits').set('Authorization', `Bearer ${token}`); expect(r.body.data[0].doneToday).toBe(true); });
  it('undoes an existing check-in', async () => { await registerUser(); await createHabit(); const auth = { Authorization: `Bearer ${token}` }; const log = await request(app).post(`/api/habits/${habitId}/logs`).set(auth); const r = await request(app).delete(`/api/habits/${habitId}/logs/${log.body.data.date}`).set(auth); expect(r.status).toBe(200); });
  it('rejects an invalid date format for undo', async () => { await registerUser(); await createHabit(); const r = await request(app).delete(`/api/habits/${habitId}/logs/2025-2-01`).set('Authorization', `Bearer ${token}`); expect(r.status).toBe(400); });
  it('rejects an impossible calendar date for undo', async () => { await registerUser(); await createHabit(); const r = await request(app).delete(`/api/habits/${habitId}/logs/2025-02-31`).set('Authorization', `Bearer ${token}`); expect(r.status).toBe(400); });
  it('rejects a future date for undo', async () => { await registerUser(); await createHabit(); const future = new Date(`${new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())}T00:00:00Z`); future.setUTCDate(future.getUTCDate() + 3); const date = future.toISOString().slice(0, 10); const r = await request(app).delete(`/api/habits/${habitId}/logs/${date}`).set('Authorization', `Bearer ${token}`); expect(r.status).toBe(400); });
  it('deletes a habit and its logs', async () => { await registerUser(); await createHabit(); const auth = { Authorization: `Bearer ${token}` }; await request(app).post(`/api/habits/${habitId}/logs`).set(auth); const r = await request(app).delete(`/api/habits/${habitId}`).set(auth); expect(r.status).toBe(200); const list = await request(app).get('/api/habits').set(auth); expect(list.body.data).toHaveLength(0); });
});
