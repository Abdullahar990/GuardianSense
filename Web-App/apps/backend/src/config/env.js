// src/config/env.js — Environment variable validation + export
// Import this at the very top of server.js so validation runs before anything else.

const REQUIRED_VARS = [
  'SUPABASE_URL',
  'SUPABASE_KEY',
  'JWT_SECRET',
];

const missing = REQUIRED_VARS.filter((key) => !process.env[key]);

// Throw rather than process.exit: exiting during import kills a Vercel function without a reason.
if (missing.length > 0) {
  throw new Error(`[Config] Missing required environment variables: ${missing.join(', ')}`);
}
if (process.env.JWT_SECRET.length < 32) {
  throw new Error('[Config] JWT_SECRET must be at least 32 characters');
}
// The old public fallback, text copied from an example, or one repeated character.
if (/guardiansense-admin-secret|change[-_ ]?(me|in)|replace[-_ ]|your[-_ ]|placeholder|^(.)\2*$/i.test(process.env.JWT_SECRET)) {
  throw new Error('[Config] JWT_SECRET is a public or placeholder value; generate a random one');
}

module.exports = {
  port:            process.env.PORT || 5001,
  supabaseUrl:     process.env.SUPABASE_URL,
  supabaseKey:     process.env.SUPABASE_KEY,
  supabaseSchema:  process.env.SUPABASE_SCHEMA || 'public',
  jwtSecret:       process.env.JWT_SECRET,
  demoMode:        process.env.DEMO_MODE === 'true',
  frontendUrl:     process.env.FRONTEND_URL || 'http://localhost:3001',
  adminFrontendUrl: process.env.ADMIN_FRONTEND_URL || 'http://localhost:3000',
  policeFrontendUrl: process.env.POLICE_FRONTEND_URL || 'http://localhost:3002',
};
