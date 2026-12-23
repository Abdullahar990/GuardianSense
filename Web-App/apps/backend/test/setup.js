// Fixed fake settings so tests never depend on (or reach) the real .env values.
Object.assign(process.env, {
  SUPABASE_URL: 'http://127.0.0.1:1',
  SUPABASE_KEY: 'test-key',
  SUPABASE_SCHEMA: 'public',
  JWT_SECRET: 'unit-test-secret-that-is-at-least-32-chars',
  DEMO_MODE: 'false',
});
