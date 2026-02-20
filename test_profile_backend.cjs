const path = require('path');
require(path.resolve(__dirname, 'server/node_modules/dotenv')).config({ path: path.resolve(__dirname, 'server/.env') });
const { createClient } = require(path.resolve(__dirname, 'server/node_modules/@supabase/supabase-js'));
const authController = require('./server/controllers/authController');

// Mock Express Request/Response
const req = {
    body: {
        email: `test_user_${Date.now()}@example.com`,
        password: 'password123',
        name: 'Test User',
        role: 'user',
        verification_token: 'test-token',
        headline: 'Test Headline',
        bio: 'Test Bio',
        location: 'Test City',
        age: 30,
        skills: ['Test Skill 1', 'Test Skill 2'],
        experience: [
            { role: 'Dev', company: 'Test Corp', date: '2020-Present', desc: 'Testing' }
        ]
    }
};

const res = {
    status: function (code) {
        this.statusCode = code;
        return this;
    },
    json: function (data) {
        console.log(`Response Status: ${this.statusCode}`);
        console.log("Response Data:", JSON.stringify(data, null, 2));

        if (this.statusCode === 201 || this.statusCode === 200) {
            console.log("✅ Registration/Update successful. Checking DB...");
            checkDB(req.body.email);
        } else {
            console.error("❌ Registration failed.");
        }
    }
};

async function checkDB(email) {
    const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
    const { data, error } = await supabase.from('users').select('*').eq('email', email).single();

    if (error) {
        console.error("❌ DB Check Failed:", error.message);
    } else {
        console.log("✅ DB Check Successful. User Data:");
        console.log("- Headline:", data.headline);
        console.log("- Bio:", data.bio);
        console.log("- Skills:", data.skills);
        console.log("- Experience:", data.experience);

        if (data.experience && data.experience.length > 0) {
            console.log("✅ Experience column exists and has data.");
        } else {
            console.error("❌ Experience column is missing or empty.");
        }
    }
}

console.log("Testing Registration with Extended Profile...");
authController.register(req, res);
