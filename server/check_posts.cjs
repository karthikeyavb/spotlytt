const supabase = require('./config/supabase');

async function checkPosts() {
    console.log("Fetching recent posts...");
    const { data, error } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);
    
    if (error) {
        console.error("Error:", error);
    } else {
        data.forEach(p => {
            console.log(`ID: ${p.id}, User: ${p.user_id}, Title: ${p.title}, Media: ${p.media_url ? p.media_url.substring(0, 50) + '...' : null}, Created: ${p.created_at}`);
        });
    }

    console.log("Fetching deleted posts or all...");
    // Let's also check if there are posts with deleted flag, if the schema has it.
    // We'll see if there's any.
}

checkPosts();
