require('dotenv').config({ path: './server/.env' });
const supabase = require('./server/config/supabase');

async function checkPosts() {
    try {
        const { data: posts, error } = await supabase
            .from('posts')
            .select('*')
            .limit(1);

        if (error) {
            console.error("Error fetching posts:", error);
            return;
        }

        if (posts.length === 0) {
            console.log("No posts found.");
        } else {
            console.log("First post keys:", Object.keys(posts[0]));
            console.log("First post user_id:", posts[0].user_id);
            console.log("Type of user_id:", typeof posts[0].user_id);
        }
    } catch (err) {
        console.error("Script error:", err);
    }
}

checkPosts();
