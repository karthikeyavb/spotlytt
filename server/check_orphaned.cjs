require('dotenv').config({ path: 'c:\\spotlight\\server\\.env' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function findOrphaned() {
    const { data: posts } = await supabase.from('posts').select('id');
    const postIds = new Set(posts.map(p => p.id));

    // Check likes
    const { data: likes } = await supabase.from('likes').select('*');
    const orphanedLikes = likes.filter(l => !postIds.has(l.post_id));
    
    // Check views
    const { data: views } = await supabase.from('post_views').select('*');
    const orphanedViews = views.filter(v => !postIds.has(v.post_id));

    // Check comments
    const { data: comments } = await supabase.from('comments').select('*');
    const orphanedComments = comments.filter(c => !postIds.has(c.post_id));

    console.log("Orphaned Likes:", orphanedLikes.length);
    console.log("Orphaned Views:", orphanedViews.length);
    console.log("Orphaned Comments:", orphanedComments.length);

    // Get unique orphaned post IDs
    const orphanedIds = [...new Set([...orphanedLikes.map(l=>l.post_id), ...orphanedViews.map(v=>v.post_id), ...orphanedComments.map(c=>c.post_id)])];
    console.log("Orphaned Post IDs:", orphanedIds);
    
    // Let's print the counts for each orphaned ID
    for (const id of orphanedIds) {
        const oLikes = orphanedLikes.filter(l => l.post_id === id).length;
        const oViews = orphanedViews.filter(v => v.post_id === id).length;
        const oComments = orphanedComments.filter(c => c.post_id === id).length;
        console.log(`Post [${id}] -> Likes: ${oLikes}, Views: ${oViews}, Comments: ${oComments}`);
    }
}

findOrphaned();
