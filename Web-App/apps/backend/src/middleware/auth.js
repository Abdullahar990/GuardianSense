const jwt = require('jsonwebtoken');
const env = require('../config/env');
const supabase = require('../config/db');
const { httpError, wrap } = require('./errors');

const ACCOUNTS = {
  hospital: ['hospitals', 'hospital_id'],
  police: ['police_stations', 'station_id'],
};

const requireRole = (...roles) => wrap(async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw httpError(401, 'Access denied. No token provided.');

  let claims;
  try {
    claims = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch (err) {
    throw httpError(401, err.name === 'TokenExpiredError' ? 'Token expired. Please login again.' : 'Invalid token.');
  }
  if (!Number.isInteger(claims.id) || claims.id < 1) throw httpError(401, 'Invalid token.');
  if (!roles.includes(claims.role)) throw httpError(403, 'Access denied.');

  if (ACCOUNTS[claims.role]) {
    const [table, key] = ACCOUNTS[claims.role];
    const { data, error } = await supabase.from(table).select('is_active').eq(key, claims.id).maybeSingle();
    if (error) throw error;
    if (!data?.is_active) throw httpError(403, 'This account is not active.');
  }

  req.user = { role: claims.role, id: claims.id, email: claims.email };
  next();
});

// A responder may only name its own id; an admin may name any.
const assertOwn = (user, id) => {
  if (user.role !== 'admin' && Number(id) !== user.id) throw httpError(403, 'Access denied.');
};

const ownOnly = (getId) => (req, res, next) => {
  assertOwn(req.user, getId(req));
  next();
};

const notInDemo = (req, res, next) => {
  if (env.demoMode) return res.status(403).json({ success: false, message: 'This is switched off in the demo.' });
  next();
};

// Hospital 1 and police station 1 are the public demo logins.
const keepDemoLogin = (id, account) => {
  if (env.demoMode && id === 1 && account.is_active) {
    throw httpError(409, 'The demo login account cannot be switched off.');
  }
};

// shortcut: per server instance, use a shared store if real accounts are ever hosted
const MAX_FAILURES = 10;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map();

// Keyed by IP and email, so nobody can lock a public demo account for visitors elsewhere.
const loginLimit = (req, res, next) => {
  const now = Date.now();
  const fresh = (times) => times.filter((t) => now - t < WINDOW_MS);
  if (attempts.size > 10000) {
    for (const [k, times] of attempts) if (!fresh(times).length) attempts.delete(k);
  }
  const key = `${req.ip} ${String(req.body.email).trim().toLowerCase()}`;
  const times = fresh(attempts.get(key) || []);
  if (times.length >= MAX_FAILURES) {
    return res.status(429).json({ success: false, message: 'Too many failed attempts. Try again in 15 minutes.' });
  }
  // Counted before the password check, so parallel requests cannot all slip through.
  times.push(now);
  attempts.set(key, times);
  res.on('finish', () => {
    if (res.statusCode !== 401) times.splice(times.indexOf(now), 1);
  });
  next();
};

module.exports = { requireRole, assertOwn, ownOnly, notInDemo, keepDemoLogin, loginLimit };
