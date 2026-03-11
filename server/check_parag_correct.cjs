require('dotenv').config({ path: 'c:\\spotlight\\server\\.env' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function check() {
    const userId = "8decc733-f80e-4635-868c-7cc1644bbb30"; // Parag's ID

    // Delete the incorrectly restored video
    console.log("Cleaning up previously restored video...");
    await supabase.from('posts').delete().eq('title', 'Restored Video').eq('user_id', userId);

    console.log("Checking all posts for Parag Soni...");
    const { data: posts } = await supabase.from('posts').select('*').eq('user_id', userId);
    console.log("Existing Posts:", posts);

    console.log("Checking if the target description exists on any post...");
    const { data: allPosts } = await supabase.from('posts').select('*').ilike('description', '%Welcome to Spotlytt%');
    console.log("Posts matching description:", allPosts);
    
    // Also check storage files just in case
    const { data: files } = await supabase.storage.from('media').list();
    const webms = files.filter(f => f.name.endsWith('.webm'));
    
    // Check post_views table for high view counts
    const { data: views } = await supabase.from('post_views').select('post_id');
    const viewCounts = views.reduce((acc, v) => {
        acc[v.post_id] = (acc[v.post_id] || 0) + 1;
        return acc;
    }, {});
    
    console.log("Top viewed posts in DB:");
    Object.entries(viewCounts)
        .sort((a,b) => b[1] - a[1])
        .slice(0, 5)
        .forEach(([pid, cnt]) => console.log(`Post: ${pid}, Views: ${cnt}`));
}
check();
