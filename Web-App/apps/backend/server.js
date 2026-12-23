require('dotenv').config();
const env = require('./src/config/env');

const express = require('express');
const cors = require('cors');
const supabase = require('./src/config/db');
const { sendError, wrap } = require('./src/middleware/errors');
const hospitalRoutes = require('./src/modules/hospital/hospital.routes');
const authRoutes = require('./src/modules/auth/auth.routes');
const adminRoutes = require('./src/modules/admin/admin.routes');
const policeRoutes = require('./src/modules/police/police.routes');

const app = express();
const PORT = env.port;

// Middleware
app.use(cors({
  origin: [
    env.frontendUrl,
    env.adminFrontendUrl,
    env.policeFrontendUrl,
  ],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
  next();
});
app.use(express.json({ limit: '20kb' }));
// Vercel's proxy sets the client address; anywhere else the header could be forged.
if (process.env.VERCEL) app.set('trust proxy', 1);
// Every body and query field in this API is a single value. Objects and arrays stop here,
// before a validator can call toString on them.
const isFlat = (input) => !Array.isArray(input) && Object.values(input).every((v) => v === null || typeof v !== 'object');
app.use((req, res, next) => {
  if (isFlat(req.body) && isFlat(req.query)) return next();
  res.status(400).json({ success: false, message: 'Every field must be a single value.' });
});

// Health check
app.get('/api/health', wrap(async (req, res) => {
  let database = 'down';
  try {
    const { error } = await supabase.from('hospitals').select('hospital_id').limit(1).abortSignal(AbortSignal.timeout(5000));
    if (!error) database = 'up';
  } catch (err) {
    console.error('Health check failed:', err.message);
  }
  res.json({ success: true, message: 'GuardianSense Hospital API is running', database });
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/police', policeRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  // Body errors carry the raw request (passwords included), so they are never logged.
  if (err.status >= 400 && err.status < 500) {
    const messages = { 'entity.parse.failed': 'Request body is not valid JSON.', 'entity.too.large': 'Request body is too large.' };
    return res.status(err.status).json({ success: false, message: messages[err.type] || 'Bad request.' });
  }
  sendError(res, err);
});

// Start server (Vercel imports the app instead)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Backend API running on http://localhost:${PORT}`);
  });
}

module.exports = app;
