require('dotenv').config();
const supabase = require('./config/supabase');

async function listUsers() {
    console.log("Fetching users from Supabase...");

    try {
        const { data, error } = await supabase
            .from('users')
            .select('*');

        if (error) {
            console.error("Error fetching users:", error);
        } else {
            if (data.length === 0) {
                console.log("No users found in the database yet.");
            } else {
                console.log(`Found ${data.length} user(s):`);
                console.table(data); // Display as a nice table
            }
        }
    } catch (err) {
        console.error("Unexpected Error:", err);
    }
}

listUsers();
