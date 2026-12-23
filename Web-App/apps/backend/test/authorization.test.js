const request = require('supertest');
const jwt = require('jsonwebtoken');
jest.mock('../src/config/db', () => require('./fakeDb'));
const db = require('../src/config/db');
const app = require('../server');

const SECRET = process.env.JWT_SECRET;
const sign = (role, id = 1, secret = SECRET, options = { expiresIn: '1h' }) =>
  jwt.sign({ role, id, email: 'x@x.example' }, secret, options);

// [method, route, allowed roles (null = public), request for another responder's id]
const H = ['hospital', 'admin'];
const P = ['police', 'admin'];
const A = ['admin'];
const ROUTES = [
  ['get', '/api/health', null],
  ['post', '/api/auth/login', null],
  ['post', '/api/auth/change-password', ['hospital', 'police']],
  ['post', '/api/admin/login', null],
  ['get', '/api/admin/dashboard/stats', A],
  ['get', '/api/admin/hospitals', A],
  ['get', '/api/admin/hospitals/:id', A],
  ['patch', '/api/admin/hospitals/:id/status', A],
  ['get', '/api/admin/police-stations', A],
  ['get', '/api/admin/police-stations/:id', A],
  ['patch', '/api/admin/police-stations/:id/status', A],
  ['get', '/api/admin/incidents', A],
  ['get', '/api/admin/incidents/:id', A],
  ['get', '/api/admin/users', A],
  ['get', '/api/admin/reports', A],
  ['get', '/api/admin/activity-log', A],
  ['post', '/api/hospitals', null],
  ['get', '/api/hospitals', A],
  ['post', '/api/hospitals/dispatch', H, { url: '/api/hospitals/dispatch', body: { incident_id: 2, hospital_id: 2 } }],
  ['get', '/api/hospitals/dispatch/:incident_id', H],
  ['patch', '/api/hospitals/dispatch/:dispatch_id/status', H, { url: '/api/hospitals/dispatch/1/status', body: { dispatch_status: 'Resolved' }, as: 2 }],
  ['get', '/api/hospitals/incidents/active', H],
  ['get', '/api/hospitals/:hospital_id/dispatches', H, { url: '/api/hospitals/2/dispatches' }],
  ['patch', '/api/hospitals/:id/status', A],
  ['get', '/api/hospitals/:id', H, { url: '/api/hospitals/2' }],
  ['put', '/api/hospitals/:id', H, { url: '/api/hospitals/2', body: { hospital_name: 'n', address: 'a', city: 'c', phone: '1', email: 'n@x.example', bed_capacity: 1 } }],
  ['delete', '/api/hospitals/:id', A],
  ['post', '/api/police', null],
  ['get', '/api/police', A],
  ['post', '/api/police/dispatch', P, { url: '/api/police/dispatch', body: { incident_id: 2, station_id: 2 } }],
  ['get', '/api/police/dispatch/:incident_id', P],
  ['patch', '/api/police/dispatch/:dispatch_id/status', P, { url: '/api/police/dispatch/2/status', body: { dispatch_status: 'Resolved' }, as: 2 }],
  ['get', '/api/police/incidents/active', P],
  ['get', '/api/police/:station_id/dispatches', P, { url: '/api/police/2/dispatches' }],
  ['patch', '/api/police/:id/status', A],
  ['get', '/api/police/:id', P, { url: '/api/police/2' }],
  ['put', '/api/police/:id', P, { url: '/api/police/2', body: { city: 'z' } }],
  ['delete', '/api/police/:id', A],
];

beforeEach(() => db.reset());

const fill = (path) => path.replace(/:\w+/g, '1');
const call = (method, url, token, body = {}) => {
  const req = request(app)[method](url);
  if (token) req.set('Authorization', `Bearer ${token}`);
  return req.send(body);
};

// Walks the Express router so a new route cannot be added without a row above.
const prefix = (layer) => layer.regexp.source.replace('^\\', '').replace('\\/?(?=\\/|$)', '').replace(/\\/g, '');
const walk = (stack, base = '') => stack.flatMap((layer) => {
  if (layer.route) {
    const path = (base + layer.route.path).replace(/(.)\/$/, '$1');
    return Object.keys(layer.route.methods).map((m) => `${m} ${path}`);
  }
  return layer.handle.stack ? walk(layer.handle.stack, base + prefix(layer)) : [];
});

test('the table lists every route of the app', () => {
  expect(walk(app._router.stack).sort()).toEqual(ROUTES.map(([m, p]) => `${m} ${p}`).sort());
});

describe.each(ROUTES.filter((r) => r[2]))('%s %s', (method, path, roles, other) => {
  const url = fill(path);
  const [role] = roles;

  it.each([
    ['no token', () => null],
    ['a tampered token', () => `${sign(role).slice(0, -4)}AAAA`],
    ['the old public fallback secret', () => sign(role, 1, 'guardiansense-admin-secret-key-change-in-production')],
    ['alg none', () => jwt.sign({ role, id: 1 }, null, { algorithm: 'none' })],
    ['another HMAC algorithm', () => sign(role, 1, SECRET, { algorithm: 'HS512' })],
    ['an expired token', () => sign(role, 1, SECRET, { expiresIn: -10 })],
  ])('401 with %s', async (_name, token) => {
    const res = await call(method, url, token());
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('403 for every other role', async () => {
    for (const wrong of ['hospital', 'police', 'admin'].filter((r) => !roles.includes(r))) {
      expect((await call(method, url, sign(wrong))).status).toBe(403);
    }
  });

  it('403 when the responder account is inactive or gone', async () => {
    for (const r of roles.filter((x) => x !== 'admin')) {
      expect((await call(method, url, sign(r, 3))).status).toBe(403);
      expect((await call(method, url, sign(r, 99))).status).toBe(403);
    }
  });

  if (other) {
    it("403 on another responder's id, and nothing changes", async () => {
      const before = JSON.stringify(db.tables);
      const res = await call(method, other.url, sign(role, other.as || 1), other.body);
      expect(res.status).toBe(403);
      expect(JSON.stringify(db.tables)).toBe(before);
    });
  }
});
