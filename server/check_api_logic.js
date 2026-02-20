require('dotenv').config({ path: './server/.env' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkApiLogic() {
    // Simulate getting all users as 'vbkarthikeya29' (ID: 1dfb154a-0e4c-4e97-b043-258258d93d03)
    const currentUserId = '1dfb154a-0e4c-4e97-b043-258258d93d03';

    console.log(`Fetching users excluding ID: ${currentUserId}`);

    const { data: users, error } = await supabase
        .from('users')
        .select('*')
        .neq('id', currentUserId);

    if (error) {
        console.error('Error:', error);
    } else {
        console.log(`Found ${users.length} users:`);
        users.forEach(u => console.log(`- ${u.full_name} (${u.email})`));

        const shanu = users.find(u => u.email === 'shanu.pudi@gmail.com');
        if (shanu) {
            console.log("\nConfirmed: 'shanu' IS in the list.");
        } else {
            console.log("\nWARNING: 'shanu' is NOT in the list.");
        }
    }
}

checkApiLogic();
