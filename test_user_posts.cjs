const path = require('path');
require(path.resolve(__dirname, 'server/node_modules/dotenv')).config({ path: path.resolve(__dirname, 'server/.env') });
const { createClient } = require(path.resolve(__dirname, 'server/node_modules/@supabase/supabase-js'));
const postController = require('./server/controllers/postController');

// Mock Express Request/Response
const req = {
    params: {
        userId: '6b9c66ce-f968-4f36-8a18-c39a5ea357a3' // Use the ID from previous test or fetch one
    }
};

const res = {
    status: function (code) {
        this.statusCode = code;
        return this;
    },
    json: function (data) {
        console.log(`Response Status: ${this.statusCode || 200}`);
        console.log("Response Data:", JSON.stringify(data, null, 2));

        if (Array.isArray(data)) {
            console.log(`✅ Successfully fetched ${data.length} posts for user.`);
        } else {
            console.error("❌ Failed to fetch posts.");
        }
    }
};

async function test() {
    console.log("Testing getPostsByUser...");

    // First, let's get a valid user ID from the DB to ensure test works
    const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
    const { data: user } = await supabase.from('users').select('id').limit(1).single();

    if (user) {
        console.log(`Using User ID: ${user.id}`);
        req.params.userId = user.id;
        await postController.getPostsByUser(req, res);
    } else {
        console.log("❌ No users found in DB to test with.");
    }
}

test();
