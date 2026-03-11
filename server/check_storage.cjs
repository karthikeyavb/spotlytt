require('dotenv').config({ path: 'c:\\spotlight\\server\\.env' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkStorage() {
    console.log("Fetching files from 'media' bucket...");
    const { data, error } = await supabase.storage.from('media').list('', {
        limit: 100,
        offset: 0,
        sortBy: { column: 'created_at', order: 'desc' }
    });

    if (error) {
        console.error("Storage Error:", error);
    } else {
        console.log(`Found ${data.length} files.`);
        data.slice(0, 10).forEach(f => {
            console.log(`File: ${f.name}, Created: ${f.created_at}, Size: ${f.metadata?.size}`);
        });
    }
}

checkStorage();
