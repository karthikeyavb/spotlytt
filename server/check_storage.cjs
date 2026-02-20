require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error("Missing SUPABASE_URL or SUPABASE_KEY in .env");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkStorage() {
    console.log("Checking storage buckets...");
    const { data, error } = await supabase
        .storage
        .listBuckets();

    if (error) {
        console.error("Error listing buckets:", error);
        return;
    }

    console.log("Existing Buckets:");
    if (data.length === 0) {
        console.log(" - No buckets found.");
    } else {
        data.forEach(bucket => {
            console.log(` - ${bucket.name} (Public: ${bucket.public})`);
        });
    }

    console.log("\nIf 'media' is missing, you must create it in the Supabase Dashboard > Storage.");
}

checkStorage();
