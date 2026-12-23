const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const env = require('../../config/env');
const supabase = require('../../config/db');
const { requireRole, notInDemo, loginLimit } = require('../../middleware/auth');
const { httpError, wrap } = require('../../middleware/errors');

const ACCOUNTS = [
  { role: 'hospital', field: 'hospital', table: 'hospitals', key: 'hospital_id', columns: 'hospital_id, hospital_name, address, city, phone, email, bed_capacity, is_active' },
  { role: 'police', field: 'station', table: 'police_stations', key: 'station_id', columns: 'station_id, station_name, address, city, phone, email, is_active' },
];
// Compared when there is no account, so an unknown email takes as long as a wrong password.
const DUMMY_HASH = bcrypt.hashSync('no-such-account', 10);

const check = (req) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) throw httpError(400, errors.array().map((e) => e.msg).join(', '));
};

const findAccount = async ({ table, columns }, column, value) => {
  const { data, error } = await supabase.from(table).select(`${columns}, password_hash`).eq(column, value).maybeSingle();
  if (error) throw error;
  return data;
};

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email')
      .isString().withMessage('Email is required').bail()
      .trim()
      .isEmail().withMessage('Must be a valid email'),
    body('password')
      .isString().withMessage('Password is required').bail()
      .notEmpty().withMessage('Password is required'),
  ],
  loginLimit,
  wrap(async (req, res) => {
    check(req);
    const { email, password } = req.body;

    // Both tables are always checked: an email in one must not shadow the same email in the other.
    const matches = [];
    for (const kind of ACCOUNTS) {
      const row = await findAccount(kind, 'email', email);
      const ok = await bcrypt.compare(password, row?.password_hash || DUMMY_HASH);
      if (row && ok) matches.push({ kind, row });
    }
    if (!matches.length) throw httpError(401, 'Invalid email or password');

    const match = matches.find((m) => m.row.is_active);
    if (!match) throw httpError(403, 'Your account is pending admin approval.');

    const { password_hash, ...account } = match.row;
    const id = account[match.kind.key];
    const token = jwt.sign({ role: match.kind.role, id, email: account.email }, env.jwtSecret, { algorithm: 'HS256', expiresIn: '8h' });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: { id, email: account.email },
        hospital: null,
        station: null,
        [match.kind.field]: account,
        session: { access_token: token, refresh_token: null, expires_at: jwt.decode(token).exp },
      },
    });
  })
);

// POST /api/auth/change-password
router.post(
  '/change-password',
  requireRole('hospital', 'police'),
  notInDemo,
  [
    body('currentPassword')
      .isString().withMessage('Current password is required').bail()
      .notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isString().withMessage('New password is required').bail()
      .isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
  ],
  wrap(async (req, res) => {
    check(req);
    const { currentPassword, newPassword } = req.body;
    const kind = ACCOUNTS.find((a) => a.role === req.user.role);
    const account = await findAccount(kind, kind.key, req.user.id);

    if (!(await bcrypt.compare(currentPassword, account.password_hash))) {
      // 400, not 401: the portals sign the user out on 401.
      throw httpError(400, 'Current password is incorrect');
    }

    const { error } = await supabase
      .from(kind.table)
      .update({ password_hash: await bcrypt.hash(newPassword, 10) })
      .eq(kind.key, req.user.id);
    if (error) throw error;

    res.json({ success: true, message: 'Password updated successfully' });
  })
);

module.exports = router;
