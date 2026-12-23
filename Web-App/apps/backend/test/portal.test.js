const request = require('supertest');
const jwt = require('jsonwebtoken');
jest.mock('../src/config/db', () => require('./fakeDb'));
const db = require('../src/config/db');
const app = require('../server');

const token = (role, id) => `Bearer ${jwt.sign({ role, id, email: 'x@x.example' }, process.env.JWT_SECRET, { expiresIn: '1h' })}`;
beforeEach(() => db.reset());

describe.each([
  ['hospitals', 'hospital'],
  ['police', 'police'],
])('GET /api/%s/incidents/active', (path, role) => {
  it('flags incidents a responder of that kind holds, without saying who', async () => {
    db.tables.incidents = [{ incident_id: 1, is_active: true }, { incident_id: 2, is_active: true }];
    const res = await request(app).get(`/api/${path}/incidents/active`).set('Authorization', token(role, 2));
    expect(res.body.data).toEqual([
      { incident_id: 1, is_active: true, taken: true },
      { incident_id: 2, is_active: true, taken: false },
    ]);
  });

  it('ignores the other kind of responder', async () => {
    db.tables.incidents = [{ incident_id: 2, is_active: true }];
    db.tables.incident_dispatch = [{ dispatch_id: 1, incident_id: 2, responder_type: role === 'police' ? 'Hospital' : 'Police' }];
    const res = await request(app).get(`/api/${path}/incidents/active`).set('Authorization', token(role, 2));
    expect(res.body.data[0].taken).toBe(false);
  });
});

it('admin tokens last 8 hours', async () => {
  const res = await request(app).post('/api/admin/login').send({ email: 'admin@x.example', password: 'guardian-demo' });
  const { iat, exp } = jwt.decode(res.body.data.token);
  expect(exp - iat).toBe(8 * 60 * 60);
});

describe('police phone numbers', () => {
  const station = { station_name: 'n', address: 'a', city: 'c', email: 'new@p.example', password: 'long-enough' };
  const register = (phone) => request(app).post('/api/police').send({ ...station, phone });
  const update = (phone) => request(app).put('/api/police/1').set('Authorization', token('police', 1)).send({ phone });

  it.each(['+1 (555) 123-4567', '000-0201'])('accepts %s', async (phone) => {
    expect((await register(phone)).status).toBe(201);
    expect((await update(phone)).status).toBe(200);
  });

  it.each(['abc', '123456789012345678901', '12.34', '12\n34'])('refuses %j', async (phone) => {
    expect((await register(phone)).status).toBe(400);
    expect((await update(phone)).status).toBe(400);
  });
});
