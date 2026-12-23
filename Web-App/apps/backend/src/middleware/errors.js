const httpError = (statusCode, message) => Object.assign(new Error(message), { statusCode });

// Clients only ever see messages written here or with httpError; everything else stays in the log.
const sendError = (res, err) => {
  if (err.statusCode < 500) {
    return res.status(err.statusCode).json({ success: false, message: err.message });
  }
  if (err.code === '23505') {
    return res.status(409).json({ success: false, message: 'That email is already registered.' });
  }
  console.error('Request failed:', err.code || '', err.message);
  res.status(500).json({ success: false, message: 'Internal server error' });
};

// Express 4 ignores rejected promises, which would end the process: every async handler goes through this.
const wrap = (fn) => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (err) {
    next(err);
  }
};

module.exports = { httpError, sendError, wrap };
