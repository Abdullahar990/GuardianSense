// Small in-memory stand-in for the parts of supabase-js this API uses.
const bcrypt = require('bcryptjs');

const KEYS = { admins: 'admin_id', hospitals: 'hospital_id', police_stations: 'station_id', incidents: 'incident_id', incident_dispatch: 'dispatch_id' };
const UNIQUE = { hospitals: ['email'], police_stations: ['email'], incident_dispatch: ['incident_id', 'responder_type'] };

const db = { tables: {}, error: null };

db.reset = () => {
  const password_hash = bcrypt.hashSync('guardian-demo', 4);
  const account = (id, email, is_active = true) => ({ address: 'a', city: 'c', phone: '1', email, is_active, password_hash, id });
  const hospital = ({ id, ...a }) => ({ hospital_id: id, hospital_name: `H${id}`, bed_capacity: 5, ...a });
  const station = ({ id, ...a }) => ({ station_id: id, station_name: `S${id}`, ...a });
  db.error = null;
  db.tables = {
    admins: [{ admin_id: 1, name: 'Admin', email: 'admin@x.example', phone: '1', password_hash }],
    hospitals: [hospital(account(1, 'h1@x.example')), hospital(account(2, 'h2@x.example')), hospital(account(3, 'h3@x.example', false))],
    police_stations: [station(account(1, 'p1@x.example')), station(account(2, 'p2@x.example')), station(account(3, 'p3@x.example', false))],
    incidents: [{ incident_id: 1, is_active: true, resolved_at: null, incident_dispatch: [] }, { incident_id: 2, is_active: true, resolved_at: null, incident_dispatch: [] }],
    incident_dispatch: [
      { dispatch_id: 1, incident_id: 1, responder_type: 'Hospital', hospital_id: 1, station_id: null, dispatch_status: 'En Route' },
      { dispatch_id: 2, incident_id: 1, responder_type: 'Police', hospital_id: null, station_id: 1, dispatch_status: 'En Route' },
    ],
  };
};

db.from = (table) => {
  const filters = [];
  let columns = '*';
  let insert;
  let update;
  const run = (one) => {
    if (db.error) return { data: null, error: db.error };
    const rows = db.tables[table];
    let found = rows.filter((r) => filters.every((f) => f(r)));
    if (insert) {
      const keys = UNIQUE[table];
      if (keys && rows.some((r) => keys.every((k) => r[k] === insert[k]))) return { data: null, error: { code: '23505', message: 'duplicate key' } };
      found = [{ [KEYS[table]]: rows.length + 1, ...insert }];
      rows.push(found[0]);
    }
    if (update) found.forEach((r) => Object.assign(r, JSON.parse(JSON.stringify(update))));
    const names = columns.split(',').map((c) => c.trim());
    const data = found.map((r) => (columns === '*' || columns.includes('(') ? { ...r } : Object.fromEntries(names.map((c) => [c, r[c]]))));
    if (table === 'incidents' && columns.includes('incident_dispatch(')) {
      data.forEach((r) => { r.incident_dispatch = db.tables.incident_dispatch.filter((d) => d.incident_id === r.incident_id); });
    }
    if (!one) return { data, count: data.length, error: null };
    if (data.length) return { data: data[0], error: null };
    return { data: null, error: one === 'single' ? { code: 'PGRST116', message: 'no rows' } : null };
  };
  const q = {
    select: (c = '*') => { columns = c; return q; },
    insert: (row) => { insert = row; return q; },
    update: (row) => { update = row; return q; },
    eq: (k, v) => { filters.push((r) => String(r[k]) === String(v)); return q; },
    neq: (k, v) => { filters.push((r) => r[k] !== v); return q; },
    gte: () => q,
    lte: () => q,
    order: () => q,
    limit: () => q,
    abortSignal: () => q,
    single: async () => run('single'),
    maybeSingle: async () => run('maybe'),
    then: (ok, fail) => Promise.resolve().then(() => run()).then(ok, fail),
  };
  return q;
};

db.reset();
module.exports = db;
