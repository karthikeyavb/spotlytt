require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function addExperienceColumn() {
    console.log("Attempting to add 'experience' column via raw SQL won't work with standard client.");
    console.log("Please run this SQL in your Supabase SQL Editor:");
    console.log(`
    ALTER TABLE users ADD COLUMN IF NOT EXISTS experience JSONB;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS age INTEGER;
    `);

    // Check if we can select it (to see if it exists)
    const { data, error } = await supabase.from('users').select('experience').limit(1);

    if (error) {
        if (error.code === '42703') { // Undefined column
            console.error("❌ Column 'experience' does not exist yet.");
        } else {
            console.error("Error checking column:", error.message);
        }
    } else {
        console.log("✅ Column 'experience' seems to exist (or query succeeded).");
    }
}

addExperienceColumn();
