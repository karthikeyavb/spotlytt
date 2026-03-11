const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
// Prefer service role key for backend operations (bypasses RLS)
// Fall back to SUPABASE_KEY for backward compatibility
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing SUPABASE_URL or SUPABASE_KEY/SUPABASE_SERVICE_ROLE_KEY in .env');
}

if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.warn('WARNING: SUPABASE_SERVICE_ROLE_KEY not found. Using SUPABASE_KEY which may be the anon key.');
    console.warn('If RLS is enabled, the backend will NOT be able to read/write data without RLS policies.');
    console.warn('Please add SUPABASE_SERVICE_ROLE_KEY to your .env file (find it in Supabase Dashboard > Settings > API).');
}

const supabase = createClient(supabaseUrl, supabaseKey);

module.exports = supabase;
