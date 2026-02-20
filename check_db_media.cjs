const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL || 'https://xyzcompany.supabase.co';
const supabaseKey = process.env.SUPABASE_KEY || 'public-anon-key';
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkMedia() {
    console.log("Fetching last 5 posts...");
    const { data: posts, error } = await supabase
        .from('posts')
        .select('id, title, media_type, media_url, created_at')
        .order('created_at', { ascending: false })
        .limit(5);

    if (error) {
        console.error("Error fetching posts:", error);
        return;
    }

    console.log("Recent Posts Media Check:");
    posts.forEach(post => {
        console.log(`\nID: ${post.id}`);
        console.log(`Title: ${post.title}`);
        console.log(`Type: ${post.media_type}`);
        console.log(`URL: ${post.media_url}`);
    });
}

checkMedia();
