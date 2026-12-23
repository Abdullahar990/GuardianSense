const request = require('supertest');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
jest.mock('../src/config/db', () => require('./fakeDb'));
const db = require('../src/config/db');
const app = require('../server');
const env = require('../src/config/env');

const token = (role, id = 1) => `Bearer ${jwt.sign({ role, id, email: 'x@x.example' }, process.env.JWT_SECRET, { expiresIn: '1h' })}`;
const login = (email, password = 'guardian-demo') => request(app).post('/api/auth/login').send({ email, password });
const newHospital = { hospital_name: 'New', address: 'a', city: 'c', phone: '123', email: 'new@x.example', bed_capacity: 3, password: 'long-enough' };
const newStation = { station_name: 'New', address: 'a', city: 'c', phone: '1234567', email: 'new@p.example', password: 'long-enough' };

let logged;
beforeEach(() => {
  db.reset();
  env.demoMode = false;
  logged = jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => logged.mockRestore());

describe('login', () => {
  it.each([['h1@x.example', 'hospital'], ['p1@x.example', 'police']])('signs in %s with its own token', async (email, role) => {
    const res = await login(email);
    expect(res.status).toBe(200);
    const { user, hospital, station, session } = res.body.data;
    expect(user).toEqual({ id: 1, email });
    expect(role === 'hospital' ? station : hospital).toBeNull();
    expect((hospital || station).password_hash).toBeUndefined();
    expect(session.refresh_token).toBeNull();
    const claims = jwt.verify(session.access_token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    expect(claims).toMatchObject({ role, id: 1, email });
    expect(claims.exp - claims.iat).toBe(8 * 3600);
    expect(session.expires_at).toBe(claims.exp);
  });

  it('gives one generic 401 for a wrong email or password, and creates nothing', async () => {
    const before = JSON.stringify(db.tables);
    for (const [email, password] of [['h1@x.example', 'wrong'], ['p1@x.example', 'wrong'], ['h3@x.example', 'wrong'], ['nobody@x.example', 'guardian-demo']]) {
      const res = await login(email, password);
      expect(res.status).toBe(401);
      expect(res.body).toEqual({ success: false, message: 'Invalid email or password' });
    }
    expect(JSON.stringify(db.tables)).toBe(before);
  });

  it('tells an inactive account with the right password to wait', async () => {
    const res = await login('p3@x.example');
    expect(res.status).toBe(403);
    expect(res.body.message).toBe('Your account is pending admin approval.');
  });

  it('is not blocked by a hospital registered under a station email', async () => {
    db.tables.hospitals.push({ hospital_id: 4, email: 'p1@x.example', is_active: false, password_hash: bcrypt.hashSync('squatter1', 4) });
    expect((await login('p1@x.example')).body.data.station.station_id).toBe(1);
  });

  it('rejects a password that is not a string', async () => {
    expect((await login('h1@x.example', 12345678)).status).toBe(400);
  });

  it('has no open registration route', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'a@b.example', password: 'long-enough' });
    expect(res.status).toBe(404);
  });
});

describe('admin', () => {
  const adminLogin = (password) => request(app).post('/api/admin/login').send({ email: 'admin@x.example', password });

  it('signs in with bcrypt only', async () => {
    const res = await adminLogin('guardian-demo');
    expect(res.status).toBe(200);
    expect((await request(app).get('/api/admin/users').set('Authorization', `Bearer ${res.body.data.token}`)).status).toBe(200);
    db.tables.admins[0].password_hash = 'plain-text-password';
    expect((await adminLogin('plain-text-password')).status).toBe(401);
  });

  it.each([
    ['get', '/api/admin/hospitals'], ['get', '/api/admin/hospitals/1'], ['patch', '/api/admin/hospitals/2/status'],
    ['get', '/api/admin/police-stations'], ['get', '/api/admin/police-stations/1'], ['patch', '/api/admin/police-stations/2/status'],
  ])('%s %s returns no password hash', async (method, url) => {
    const res = await request(app)[method](url).set('Authorization', token('admin'));
    expect(res.status).toBe(200);
    expect(JSON.stringify(res.body)).not.toContain('password_hash');
  });
});

describe('registration', () => {
  it.each([['/api/hospitals', 'hospitals', newHospital], ['/api/police', 'police_stations', newStation]])(
    '%s stores a bcrypt hash, stays inactive and refuses a duplicate email', async (url, table, body) => {
      const res = await request(app).post(url).send({ ...body, is_active: true });
      expect(res.status).toBe(201);
      expect(res.body.message).toMatch(/admin approval/);
      expect(res.body.data.password_hash).toBeUndefined();
      const row = db.tables[table].at(-1);
      expect(row.is_active).toBe(false);
      expect(bcrypt.compareSync('long-enough', row.password_hash)).toBe(true);
      const again = await request(app).post(url).send(body);
      expect(again.status).toBe(409);
      expect((await request(app).post(url).send({ ...body, email: 'z@z.example', password: 'short' })).status).toBe(400);
      expect((await request(app).post(url).send({ ...body, email: 'z@z.example', password: undefined })).status).toBe(400);
    });

  it('a station cannot activate itself or set a hash through PUT', async () => {
    const res = await request(app).put('/api/police/1').set('Authorization', token('police'))
      .send({ city: 'z', is_active: false, password_hash: 'x', station_id: 9 });
    expect(res.status).toBe(200);
    expect(db.tables.police_stations[0]).toMatchObject({ city: 'z', is_active: true, station_id: 1 });
    expect(db.tables.police_stations[0].password_hash).not.toBe('x');
  });
});

describe('change password', () => {
  const change = (role, body) => request(app).post('/api/auth/change-password').set('Authorization', token(role)).send(body);

  it.each([['hospital', 'hospitals'], ['police', 'police_stations']])('changes only the %s of the token', async (role, table) => {
    const other = db.tables[table][1].password_hash;
    const email = db.tables[table][1].email;
    expect((await change(role, { email, currentPassword: 'guardian-demo', newPassword: 'brand-new-pass' })).status).toBe(200);
    expect(bcrypt.compareSync('brand-new-pass', db.tables[table][0].password_hash)).toBe(true);
    expect(db.tables[table][1].password_hash).toBe(other);
  });

  it('refuses a wrong current password or a short new one', async () => {
    expect((await change('hospital', { currentPassword: 'nope', newPassword: 'brand-new-pass' })).status).toBe(400);
    expect((await change('hospital', { currentPassword: 'guardian-demo', newPassword: 'short' })).status).toBe(400);
  });
});

describe('dispatch', () => {
  const resolve = (base, id, role) => request(app).patch(`/api/${base}/dispatch/${id}/status`)
    .set('Authorization', token(role)).send({ dispatch_status: 'Resolved' });

  it('closes the incident only when every dispatch is resolved', async () => {
    expect((await resolve('hospitals', 1, 'hospital')).status).toBe(200);
    expect(db.tables.incidents[0]).toMatchObject({ is_active: true, resolved_at: null });
    expect((await resolve('police', 2, 'police')).status).toBe(200);
    expect(db.tables.incidents[0].is_active).toBe(false);
    expect(db.tables.incidents[0].resolved_at).toBeTruthy();
  });

  it.each([['hospitals', 'hospital', 'hospital_id'], ['police', 'police', 'station_id']])(
    '%s: a lost race is a 409', async (base, role, key) => {
      const real = db.from;
      // The duplicate check sees nothing, the insert then hits the unique constraint.
      jest.spyOn(db, 'from').mockImplementation((table) => {
        const q = real(table);
        if (table === 'incident_dispatch') {
          const maybe = q.maybeSingle;
          let inserting = false;
          const insert = q.insert;
          q.insert = (row) => { inserting = true; return insert(row); };
          q.maybeSingle = () => (inserting ? maybe() : Promise.resolve({ data: null, error: null }));
        }
        return q;
      });
      const res = await request(app).post(`/api/${base}/dispatch`).set('Authorization', token(role))
        .send({ incident_id: 1, [key]: 1 });
      db.from.mockRestore();
      expect(res.status).toBe(409);
    });
});

describe('demo mode', () => {
  beforeEach(() => { env.demoMode = true; });
  const off = 'This is switched off in the demo.';

  it.each([
    ['post', '/api/hospitals', null, newHospital],
    ['post', '/api/police', null, newStation],
    ['put', '/api/hospitals/1', 'hospital', newHospital],
    ['put', '/api/police/1', 'police', { city: 'z' }],
    ['delete', '/api/hospitals/2', 'admin', {}],
    ['delete', '/api/police/2', 'admin', {}],
    ['post', '/api/auth/change-password', 'hospital', { currentPassword: 'guardian-demo', newPassword: 'brand-new-pass' }],
  ])('%s %s is switched off', async (method, url, role, body) => {
    const before = JSON.stringify(db.tables);
    const req = request(app)[method](url);
    if (role) req.set('Authorization', token(role));
    const res = await req.send(body);
    expect(res.status).toBe(403);
    expect(res.body.message).toBe(off);
    expect(JSON.stringify(db.tables)).toBe(before);
  });

  it.each(['/api/hospitals', '/api/police', '/api/admin/hospitals', '/api/admin/police-stations'])(
    '%s/1/status cannot switch off the demo login, other toggles work', async (base) => {
      const toggle = (id) => request(app).patch(`${base}/${id}/status`).set('Authorization', token('admin'));
      const res = await toggle(1);
      expect(res.status).toBe(409);
      expect(res.body.message).toBe('The demo login account cannot be switched off.');
      expect((await toggle(2)).status).toBe(200);
    });
});

describe('errors and headers', () => {
  it.each([
    ['get', '/api/hospitals'], ['get', '/api/police'], ['get', '/api/hospitals/1'], ['get', '/api/police/1/dispatches'],
    ['get', '/api/admin/hospitals'], ['patch', '/api/hospitals/dispatch/1/status'],
  ])('%s %s hides database details', async (method, url) => {
    db.error = { message: 'relation "secret_table" does not exist', code: '42P01' };
    const res = await request(app)[method](url).set('Authorization', token('admin')).send({ dispatch_status: 'Resolved' });
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ success: false, message: 'Internal server error' });
  });

  it('login hides database details', async () => {
    db.error = { message: 'secret detail' };
    const res = await login('h1@x.example');
    expect(res.status).toBe(500);
    expect(JSON.stringify(res.body)).not.toContain('secret');
  });

  it('answers malformed and oversized JSON in JSON without logging it', async () => {
    const bad = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{"password":"hunter2hunter2",');
    expect(bad.status).toBe(400);
    expect(bad.body).toEqual({ success: false, message: 'Request body is not valid JSON.' });
    const big = await login('h1@x.example', 'x'.repeat(30000));
    expect(big.status).toBe(413);
    expect(big.body.success).toBe(false);
    expect(JSON.stringify(logged.mock.calls)).not.toContain('hunter2');
  });

  it('sets safe headers and allows only the three frontends', async () => {
    const res = await request(app).get('/api/health').set('Origin', env.frontendUrl);
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.headers['access-control-allow-origin']).toBe(env.frontendUrl);
    const evil = await request(app).get('/api/health').set('Origin', 'https://evil.example');
    expect(evil.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('health reports the database', async () => {
    expect((await request(app).get('/api/health')).body.database).toBe('up');
    db.error = { message: 'down' };
    expect((await request(app).get('/api/health')).body.database).toBe('down');
  });

  it.each([undefined, 'too-short'])('refuses to start with JWT_SECRET=%s', (secret) => {
    const real = process.env.JWT_SECRET;
    if (secret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = secret;
    expect(() => jest.isolateModules(() => require('../src/config/env'))).toThrow(/JWT_SECRET/);
    process.env.JWT_SECRET = real;
  });
});
