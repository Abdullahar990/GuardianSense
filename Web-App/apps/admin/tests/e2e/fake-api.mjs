// The API contract the portals use, in memory, with the demo's made-up data.
export const PASSWORD = 'guardian-demo';
export const LONG_NAME = 'LlanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogochGrandHospitalAndPoliceStation';

const hospital = (id, name, city, beds, active) => ({ hospital_id: id, hospital_name: name, address: `${id} Sample Road`, city, phone: `000-010${id}`, email: `${['hospital', 'riverside', 'northern'][id - 1]}@guardiansense.example`, bed_capacity: beds, is_active: active });
const station = (id, name, city, active) => ({ station_id: id, station_name: name, address: `${id + 3} Sample Road`, city, phone: `000-020${id}`, email: `${['police', 'canal', 'hill'][id - 1]}@guardiansense.example`, is_active: active });

export function fakeApi({ now = Date.now(), longName = false } = {}) {
  const at = (minutes) => new Date(now - minutes * 60000).toISOString();
  const db = {
    hospitals: [hospital(1, 'Demo General Hospital', 'Lahore', 220, true), hospital(2, 'Demo Riverside Clinic', 'Lahore', 80, true), hospital(3, 'Demo Northern Hospital', 'Islamabad', 140, false)],
    stations: [station(1, 'Demo Central Station', 'Lahore', true), station(2, 'Demo Canal Station', 'Lahore', true), station(3, 'Demo Hill Station', 'Islamabad', false)],
    incidents: [[31.5, 74.3, 6], [31.55, 74.35, 18], [31.45, 74.25, 41], [31.6, 74.4, 55], [31.52, 74.28, 1440, 1380], [31.48, 74.33, 2880, 2820]]
      .map(([latitude, longitude, ago, resolved], i) => ({ incident_id: i + 1, latitude, longitude, detected_at: at(ago), resolved_at: resolved ? at(resolved) : null, is_active: !resolved })),
    dispatches: [[2, 'Hospital', 1, 'Pending', 15], [3, 'Hospital', 2, 'En Route', 38], [3, 'Police', 1, 'En Route', 37], [5, 'Hospital', 1, 'Resolved', 1430], [5, 'Police', 1, 'Resolved', 1428], [6, 'Hospital', 1, 'Resolved', 2870]]
      .map(([incident_id, responder_type, id, dispatch_status, ago], i) => ({ dispatch_id: i + 1, incident_id, responder_type, hospital_id: responder_type === 'Hospital' ? id : null, station_id: responder_type === 'Police' ? id : null, dispatch_status, dispatched_at: at(ago) })),
  };
  if (longName) {
    db.hospitals[0].hospital_name = LONG_NAME;
    db.stations[0].station_name = LONG_NAME;
  }

  const ok = (data, status = 200) => ({ status, body: { success: true, data } });
  const no = (status, message) => ({ status, body: { success: false, message } });
  const incident = (id) => db.incidents.find((i) => i.incident_id === id);
  const active = (kind) => db.incidents.filter((i) => i.is_active).map((i) => ({ ...i, taken: db.dispatches.some((d) => d.incident_id === i.incident_id && d.responder_type === kind) }));
  const joined = (d) => ({ ...d, incidents: incident(d.incident_id) });
  const toggle = (row) => { row.is_active = !row.is_active; return ok(row); };

  function dispatch(kind, key, body) {
    if (!incident(body.incident_id)?.is_active) return no(404, 'Incident not found');
    if (db.dispatches.some((d) => d.incident_id === body.incident_id && d.responder_type === kind)) return no(409, `A ${kind.toLowerCase()} unit has already been dispatched to this incident`);
    const row = { dispatch_id: db.dispatches.length + 1, incident_id: body.incident_id, responder_type: kind, hospital_id: null, station_id: null, [key]: body[key], dispatch_status: 'Pending', dispatched_at: new Date(now).toISOString() };
    db.dispatches.push(row);
    return ok(row, 201);
  }

  function answer(method, url, body) {
    const path = url.pathname.replace('/api', '');
    let m;
    if (path === '/auth/login') {
      const h = db.hospitals.find((x) => x.email === body.email);
      const s = db.stations.find((x) => x.email === body.email);
      if (body.password !== PASSWORD || !(h || s)) return no(401, 'Invalid email or password');
      return ok({ hospital: h ?? null, station: s ?? null, session: { access_token: 'fake' } });
    }
    if (path === '/admin/login') {
      if (body.password !== PASSWORD) return no(401, 'Invalid email or password');
      return ok({ admin: { admin_id: 1, name: longName ? LONG_NAME : 'Demo Admin', email: body.email, phone: '000-0000' }, token: 'fake' });
    }
    if (path === '/auth/change-password') return no(403, 'This is switched off in the demo.');
    if (method === 'POST' && (path === '/hospitals' || path === '/police')) return no(403, 'This is switched off in the demo.');
    if (path === '/hospitals/incidents/active') return ok(active('Hospital'));
    if (path === '/police/incidents/active') return ok(active('Police'));
    if (path === '/hospitals/dispatch') return dispatch('Hospital', 'hospital_id', body);
    if (path === '/police/dispatch') return dispatch('Police', 'station_id', body);
    if ((m = path.match(/^\/(hospitals|police)\/dispatch\/(\d+)\/status$/))) {
      const row = db.dispatches.find((d) => d.dispatch_id === Number(m[2]));
      if ({ Pending: 'En Route', 'En Route': 'Resolved' }[row?.dispatch_status] !== body.dispatch_status) return no(422, 'Invalid status transition');
      row.dispatch_status = body.dispatch_status;
      if (db.dispatches.filter((d) => d.incident_id === row.incident_id).every((d) => d.dispatch_status === 'Resolved')) Object.assign(incident(row.incident_id), { is_active: false, resolved_at: new Date(now).toISOString() });
      return ok(row);
    }
    if ((m = path.match(/^\/hospitals\/(\d+)\/dispatches$/))) return ok(db.dispatches.filter((d) => d.hospital_id === Number(m[1])).map(joined));
    if ((m = path.match(/^\/police\/(\d+)\/dispatches$/))) return ok(db.dispatches.filter((d) => d.station_id === Number(m[1])).map(joined));
    if (path === '/admin/dashboard/stats') {
      return ok({ active_hospitals: db.hospitals.filter((h) => h.is_active).length, active_police_stations: db.stations.filter((s) => s.is_active).length, active_incidents: active().length, resolved_incidents: db.incidents.length - active().length, total_dispatches: db.dispatches.length });
    }
    if (path === '/admin/hospitals') return ok(db.hospitals);
    if (path === '/admin/police-stations') return ok(db.stations);
    if ((m = path.match(/^\/admin\/hospitals\/(\d+)\/status$/))) return toggle(db.hospitals[m[1] - 1]);
    if ((m = path.match(/^\/admin\/police-stations\/(\d+)\/status$/))) return toggle(db.stations[m[1] - 1]);
    const withDispatches = (i) => ({ ...i, incident_dispatch: db.dispatches.filter((d) => d.incident_id === i.incident_id) });
    if (path === '/admin/incidents') return ok(db.incidents.filter((i) => i.is_active).map(withDispatches));
    if (path === '/admin/reports') {
      const q = url.searchParams;
      const rows = db.incidents.map(withDispatches).filter((i) => (!q.get('from_date') || i.detected_at >= q.get('from_date'))
        && (!q.get('to_date') || i.detected_at <= q.get('to_date'))
        && (!q.get('department') || i.incident_dispatch.some((d) => d.responder_type === q.get('department'))));
      const count = (kind) => rows.flatMap((i) => i.incident_dispatch).filter((d) => d.responder_type === kind).length;
      return ok({ total_incidents: rows.length, active_incidents: rows.filter((i) => i.is_active).length, resolved_incidents: rows.filter((i) => !i.is_active).length, hospital_dispatches: count('Hospital'), police_dispatches: count('Police'), incidents: rows });
    }
    if (path === '/admin/activity-log') {
      return ok(db.dispatches.map((d) => ({ title: `${d.responder_type} dispatched (${d.dispatch_status})`, category: d.responder_type === 'Hospital' ? 'Medical' : 'Police', actor: 'Dispatch', timestamp: d.dispatched_at })).sort((a, b) => b.timestamp.localeCompare(a.timestamp)));
    }
    if ((m = path.match(/^\/police\/(\d+)$/))) return ok(Object.assign(db.stations[m[1] - 1], body));
    return no(404, `no fake for ${method} ${path}`);
  }

  const broken = [];
  db.fail = (pattern, how) => broken.push([pattern, how]);
  db.heal = () => broken.splice(0);
  db.install = (page) => page.route(/\/api\//, async (route) => {
    const request = route.request();
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    const url = new URL(request.url());
    const how = broken.find(([pattern]) => pattern.test(url.pathname))?.[1];
    if (how === 'abort') return route.abort();
    const { status, body } = how ? no(how, how === 401 ? 'Token expired. Please login again.' : 'Refused on purpose') : answer(request.method(), url, request.postDataJSON());
    return route.fulfill({ status, headers, json: body });
  });
  return db;
}
