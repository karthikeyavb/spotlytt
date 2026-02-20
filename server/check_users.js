require('dotenv').config({ path: './server/.env' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing SUPABASE_URL or SUPABASE_KEY');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkUsers() {
    console.log("Fetching all users...");
    const { data: users, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching users:', error);
    } else {
        console.log(`Found ${users.length} users (ordered by newest):`);
        users.forEach(u => {
            console.log(`[${u.created_at}] ${u.full_name} (${u.email}) \n    ID: ${u.id} \n    Verified: ${u.is_verified}`);
        });
    }
}

checkUsers();
