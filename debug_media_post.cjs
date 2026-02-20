const path = require('path');
require(path.resolve(__dirname, 'server/node_modules/dotenv')).config({ path: path.resolve(__dirname, 'server/.env') });
const { createClient } = require(path.resolve(__dirname, 'server/node_modules/@supabase/supabase-js'));

async function debugPostCreation() {
    console.log("Debugging Post Creation with Media...");

    const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

    try {
        // 1. Get a user
        const { data: user } = await supabase.from('users').select('id').limit(1).single();
        if (!user) {
            console.error("❌ No user found to test with.");
            return;
        }
        console.log(`Using User ID: ${user.id}`);

        // 2. Try to insert a post with media fields directly
        const newPost = {
            user_id: user.id,
            title: "Debug Audio Post",
            description: "audio_only",
            skill_category: "Debugging",
            tags: ["debug"],
            media_type: "audio",
            media_url: "blob:http://localhost:5173/fake-url",
            video_url: "blob:http://localhost:5173/fake-url"
        };

        console.log("Attempting to insert:", newPost);

        const { data, error } = await supabase
            .from('posts')
            .insert([newPost])
            .select()
            .single();

        if (error) {
            console.error("❌ Insert Failed:", error);
            console.log("Details:", error.details);
            console.log("Hint:", error.hint);
            console.log("Message:", error.message);
        } else {
            console.log("✅ Insert Successful:", data);
        }

    } catch (err) {
        console.error("Unexpected Error:", err);
    }
}

debugPostCreation();
