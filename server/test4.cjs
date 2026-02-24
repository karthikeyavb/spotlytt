require('dotenv').config();
const supabase = require('./config/supabase');

async function testDeleteWithFk() {
    // 1. Create a post
    const { data: post, error: postErr } = await supabase.from('posts').insert([{
        user_id: '1dfb154a-0e4c-4e97-b043-258258d93d03',
        title: 'Test Post for FK',
        media_type: 'video'
    }]).select().single();
    if (postErr) return console.error('Create post failed', postErr);

    // 2. Create a comment
    const { data: comment, error: commentErr } = await supabase.from('comments').insert([{
        post_id: post.id,
        user_id: '1dfb154a-0e4c-4e97-b043-258258d93d03',
        content: 'Test comment'
    }]).select().single();
    if (commentErr) return console.error('Create comment failed', commentErr);

    // 3. Test delete the post
    const { data: deleted, error: deleteErr } = await supabase.from('posts').delete().eq('id', post.id).select();

    console.log("Deleted data:", deleted);
    console.log("Delete error:", deleteErr);
}

testDeleteWithFk();
