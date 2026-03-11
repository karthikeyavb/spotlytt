require('dotenv').config({ path: 'c:\\spotlight\\server\\.env' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function run() {
    // 1. Delete user stupid 
    const stupidUserId = '74d1b79a-7acb-4b1c-aab4-a9f4536cbf44';
    console.log("Deleting stupid user and posts...");
    await supabase.from('posts').delete().eq('user_id', stupidUserId);
    await supabase.from('users').delete().eq('id', stupidUserId);
    console.log("Deleted stupid user.");

    // 2. Find Parag Soni
    const { data: users, error } = await supabase.from('users').select('*').or('email.eq.parag.soni@outlook.com,username.eq.paragsoni,full_name.ilike.%parag%');
    console.log("Found Parag users:", users?.length);
    if (users && users.length > 0) {
        users.forEach(u => console.log(`User: ${u.id} | Name: ${u.full_name} | Username: ${u.username} | Email: ${u.email}`));
    }
}
run();
