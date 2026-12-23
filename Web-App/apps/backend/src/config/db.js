const { createClient } = require('@supabase/supabase-js');
const env = require('./env');

const supabase = createClient(env.supabaseUrl, env.supabaseKey, {
  db: { schema: env.supabaseSchema },
  auth: { persistSession: false },
});

module.exports = supabase;
