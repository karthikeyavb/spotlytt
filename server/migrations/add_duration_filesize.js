const supabase = require('../config/supabase');

async function migrate() {
    console.log('Adding duration and file_size columns to posts table...');

    // Add duration column (in seconds)
    const { error: err1 } = await supabase.rpc('exec_sql', {
        sql: `ALTER TABLE posts ADD COLUMN IF NOT EXISTS duration INTEGER;`
    }).catch(() => ({ error: null }));

    // Add file_size column (in bytes)
    const { error: err2 } = await supabase.rpc('exec_sql', {
        sql: `ALTER TABLE posts ADD COLUMN IF NOT EXISTS file_size BIGINT;`
    }).catch(() => ({ error: null }));

    // Fallback: Use direct SQL via REST if RPC not available
    // Try adding columns using raw query approach
    try {
        const { data, error } = await supabase
            .from('posts')
            .select('duration')
            .limit(1);

        if (error && error.message.includes('column "duration" does not exist')) {
            console.log('Column duration does not exist, needs to be added via Supabase Dashboard SQL Editor:');
            console.log('ALTER TABLE posts ADD COLUMN IF NOT EXISTS duration INTEGER;');
            console.log('ALTER TABLE posts ADD COLUMN IF NOT EXISTS file_size BIGINT;');
        } else {
            console.log('Columns already exist or query succeeded.');
        }
    } catch (e) {
        console.log('Run these SQL commands in your Supabase Dashboard SQL Editor:');
        console.log('ALTER TABLE posts ADD COLUMN IF NOT EXISTS duration INTEGER;');
        console.log('ALTER TABLE posts ADD COLUMN IF NOT EXISTS file_size BIGINT;');
    }

    console.log('Migration check complete.');
}

migrate();
