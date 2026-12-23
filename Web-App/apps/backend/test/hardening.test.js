const request = require('supertest');
const jwt = require('jsonwebtoken');
jest.mock('../src/config/db', () => require('./fakeDb'));
const db = require('../src/config/db');
const app = require('../server');
const env = require('../src/config/env');
const { wrap } = require('../src/middleware/errors');

const sign = (claims) => `Bearer ${jwt.sign(claims, process.env.JWT_SECRET, { expiresIn: '1h' })}`;
const token = (role) => sign({ role, id: 1 });

let logged;
beforeEach(() => {
  db.reset();
  env.demoMode = false;
  logged = jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => logged.mockRestore());

const station = { station_name: 'n', address: 'a', city: 'c', phone: '123', email: 'n@x.example' };
const hospital = { hospital_name: 'n', address: 'a', city: 'c', phone: '1', email: 'n@x.example', bed_capacity: 1 };
// Every route that takes a body, with a body that would otherwise be accepted.
const BODIES = [
  ['post', '/api/auth/login', null, { email: 'h1@x.example', password: 'guardian-demo' }],
  ['post', '/api/admin/login', null, { email: 'admin@x.example', password: 'guardian-demo' }],
  ['post', '/api/auth/change-password', 'hospital', { currentPassword: 'guardian-demo', newPassword: 'brand-new-pass' }],
  ['post', '/api/hospitals', null, { ...hospital, password: 'long-enough' }],
  ['post', '/api/police', null, { ...station, password: 'long-enough' }],
  ['post', '/api/hospitals/dispatch', 'admin', { incident_id: 2, hospital_id: 1 }],
  ['post', '/api/police/dispatch', 'admin', { incident_id: 2, station_id: 1 }],
  ['patch', '/api/hospitals/dispatch/1/status', 'admin', { dispatch_status: 'Resolved' }],
  ['patch', '/api/police/dispatch/2/status', 'admin', { dispatch_status: 'Resolved' }],
  ['put', '/api/hospitals/1', 'hospital', hospital],
  ['put', '/api/police/1', 'police', station],
];
const WEIRD = [{ toString: null }, { toString: 'x', valueOf: null }, ['a'], [1, 2], [{ toString: null }], 12345678901, null, { a: { b: 1 } }, {}, []];

describe.each(BODIES)('%s %s', (method, url, role, body) => {
  it('answers weird values with 4xx JSON and changes nothing', async () => {
    const before = JSON.stringify(db.tables);
    const bodies = [[], [1], [{ toString: null }], { extra: { toString: null } }];
    for (const field of Object.keys(body)) bodies.push(...WEIRD.map((value) => ({ ...body, [field]: value })));
    for (const sent of bodies) {
      const req = request(app)[method](url);
      if (role) req.set('Authorization', token(role));
      const res = await req.send(sent);
      expect([JSON.stringify(sent), res.status >= 400 && res.status < 500]).toEqual([JSON.stringify(sent), true]);
      expect(res.body.success).toBe(false);
    }
    expect(JSON.stringify(db.tables)).toBe(before);
    expect((await request(app).get('/api/health')).status).toBe(200);
  }, 30000);
});

it('wrap sends a rejected async handler to next', async () => {
  const boom = new Error('boom');
  const next = jest.fn();
  await wrap(async () => { throw boom; })({}, {}, next);
  expect(next).toHaveBeenCalledWith(boom);
});

describe('bad input is a 400, not a 500', () => {
  const get = (url) => request(app).get(url).set('Authorization', token('admin'));

  it.each([
    '/api/admin/incidents?from_date=2020-W01-1',
    '/api/admin/incidents?to_date=2020-001',
    '/api/admin/incidents?from_date=2020-02-30',
    '/api/admin/incidents?from_date=2020-01-01&from_date=2021-01-01',
    '/api/admin/incidents?from_date[toString]=1',
    '/api/admin/incidents?status=active&status=resolved',
    '/api/admin/reports?from_date=2020-W01-1',
    '/api/admin/reports?to_date=0000-01-01',
    '/api/admin/activity-log?limit=-1',
    '/api/admin/activity-log?limit=0',
    '/api/admin/activity-log?limit=101',
    '/api/admin/activity-log?limit=1&limit=2',
    '/api/admin/hospitals/2147483648',
    '/api/admin/police-stations/2147483648',
    '/api/admin/incidents/2147483648',
    '/api/hospitals/2147483648',
    '/api/hospitals/2147483648/dispatches',
    '/api/hospitals/dispatch/2147483648',
    '/api/police/2147483648',
    '/api/police/2147483648/dispatches',
    '/api/police/dispatch/2147483648',
  ])('%s', async (url) => {
    const res = await get(url);
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it.each([
    '/api/admin/incidents?from_date=2020-01-01&to_date=2020-01-02T10:30:00.000Z',
    '/api/admin/reports?from_date=2020-01-01T00:00:00%2B05:00',
    '/api/admin/activity-log?limit=100',
    '/api/admin/activity-log',
  ])('still accepts %s', async (url) => {
    expect((await get(url)).status).toBe(200);
  });

  it.each([
    ['post', '/api/hospitals/dispatch', { incident_id: 2147483648, hospital_id: 1 }],
    ['post', '/api/police/dispatch', { incident_id: [1, 2], station_id: 1 }],
    ['patch', '/api/hospitals/dispatch/2147483648/status', { dispatch_status: 'Resolved' }],
    ['patch', '/api/police/dispatch/2147483648/status', { dispatch_status: 'Resolved' }],
  ])('%s %s %j', async (method, url, body) => {
    expect((await request(app)[method](url).set('Authorization', token('admin')).send(body)).status).toBe(400);
  });
});

it('dashboard stats report a query error instead of zeros', async () => {
  db.error = { message: 'secret detail' };
  const res = await request(app).get('/api/admin/dashboard/stats').set('Authorization', token('admin'));
  expect(res.status).toBe(500);
  expect(res.body).toEqual({ success: false, message: 'Internal server error' });
});

it.each([
  [{ role: 'admin' }], [{ role: 'hospital' }], [{ role: 'police', id: '1' }], [{ role: 'hospital', id: 0 }],
])('401 for a signed token without a usable id: %j', async (claims) => {
  const url = claims.role === 'admin' ? '/api/admin/users' : `/api/${claims.role === 'police' ? 'police' : 'hospitals'}/incidents/active`;
  expect((await request(app).get(url).set('Authorization', sign(claims))).status).toBe(401);
});

describe.each(['/api/auth/login', '/api/admin/login'])('login limit on %s', (url) => {
  const email = url.includes('admin') ? 'admin@x.example' : 'h1@x.example';
  const attempt = (address, password) => request(app).post(url).send({ email: address, password });

  it('allows 10 failures per IP and email in 15 minutes, counting only failures', async () => {
    const clock = jest.spyOn(Date, 'now').mockReturnValue(1e12 + url.length * 1e9);
    for (let i = 0; i < 12; i++) expect((await attempt(email, 'guardian-demo')).status).toBe(200);
    for (let i = 0; i < 10; i++) expect((await attempt(email.toUpperCase(), 'wrong-password')).status).toBe(401);
    const blocked = await attempt(email, 'guardian-demo');
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({ success: false, message: 'Too many failed attempts. Try again in 15 minutes.' });
    expect((await attempt('other@x.example', 'wrong-password')).status).toBe(401);
    clock.mockReturnValue(Date.now() + 15 * 60 * 1000 + 1);
    expect((await attempt(email, 'guardian-demo')).status).toBe(200);
    clock.mockRestore();
  }, 30000);

  it('holds against requests sent all at once', async () => {
    const all = await Promise.all(Array.from({ length: 25 }, () => attempt(`burst-${url.split('/')[2]}@x.example`, 'wrong-password')));
    expect(all.filter((r) => r.status === 401)).toHaveLength(10);
  }, 30000);
});

it('a proxy header cannot reset the limit off Vercel', async () => {
  const statuses = [];
  for (let i = 0; i < 11; i++) {
    const res = await request(app).post('/api/auth/login').set('X-Forwarded-For', `10.0.0.${i}`)
      .send({ email: 'spoof@x.example', password: 'wrong-password' });
    statuses.push(res.status);
  }
  expect(statuses.at(-1)).toBe(429);
}, 30000);

it.each([
  'guardiansense-admin-secret-key-change-in-production',
  'replace-with-at-least-32-random-characters',
  'your-jwt-secret-goes-here-please-change-me',
  'x'.repeat(40),
])('refuses to start with the placeholder secret %s', (secret) => {
  const real = process.env.JWT_SECRET;
  process.env.JWT_SECRET = secret;
  expect(() => jest.isolateModules(() => require('../src/config/env'))).toThrow(/JWT_SECRET/);
  process.env.JWT_SECRET = real;
});
