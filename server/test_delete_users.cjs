const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const supabase = require('./config/supabase');

(async () => {
    console.log("Deleting test users...");

    // The previously created test emails
    const testEmails = [
        'test1771997064409@example.com',
        'test1771997147395@example.com'
    ];

    for (const email of testEmails) {
        const { data, error } = await supabase
            .from('users')
            .delete()
            .eq('email', email)
            .select();

        if (error) {
            console.error(`Failed to delete ${email}:`, error);
        } else {
            console.log(`Deleted user: ${email}`, data.length ? data[0].id : 'Not found');
        }
    }
    console.log("Done deleting test users.");
})();
