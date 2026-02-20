require('dotenv').config();
const supabase = require('./config/supabase');

async function testSchema() {
    console.log("Testing database schema...");

    // Try to insert a dummy user with the new columns
    // We use a non-existent email to avoid conflicts, or handle conflict
    const testEmail = `test_schema_${Date.now()}@example.com`;

    try {
        const { data, error } = await supabase
            .from('users')
            .insert([
                {
                    email: testEmail,
                    password_hash: 'test',
                    full_name: 'Test Schema',
                    verification_token: 'test_token',
                    is_verified: false
                }
            ])
            .select();

        if (error) {
            console.error("Database Error:", error);
            if (error.code === '42703') { // Postgres code for undefined column
                console.error("DIAGNOSIS: Missing columns! You did not run the SQL to add 'verification_token' and 'is_verified'.");
            }
        } else {
            console.log("Success! Columns exist. User inserted:");
            // Clean up
            await supabase.from('users').delete().eq('email', testEmail);
        }
    } catch (err) {
        console.error("Unexpected Error:", err);
    }
}

testSchema();
