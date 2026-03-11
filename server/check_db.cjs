require('dotenv').config({ path: 'c:\\spotlight\\server\\.env' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkPosts() {
    console.log("Fetching recent posts to see why a video is missing...");
    const { data: posts, error } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);
    
    if (error) {
        console.error("Fetch Error:", error);
    } else {
        console.log("Recent Posts:");
        posts.forEach(p => {
            console.log(`ID: ${p.id}, user_id: ${p.user_id}, type: ${p.media_type}, media_url: ${p.media_url ? 'Yes' : 'No'}, is_flagged: ${p.is_flagged}, title: ${p.title}`);
        });
    }

    const { data: all_posts } = await supabase.from('posts').select('id, user_id, title, media_type, media_url, is_flagged').order('created_at', { ascending: false }).limit(20);
    console.log("\nLast 20 posts:");
    all_posts.forEach(p => console.log(p));
}

checkPosts();
