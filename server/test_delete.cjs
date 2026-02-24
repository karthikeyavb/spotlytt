require('dotenv').config();
const supabase = require('./config/supabase');

async function testDelete() {
    console.log("Testing deletion with backend Supabase client...");
    const { data: fetchPost } = await supabase.from('posts').select('id, user_id').limit(1).single();
    if (!fetchPost) {
        console.log("No posts found to test.");
        return;
    }
    console.log("Found post:", fetchPost);

    console.log("Attempting to delete post with ID", fetchPost.id);
    const { data, error } = await supabase
        .from('posts')
        .delete()
        .eq('id', fetchPost.id)
        .select();

    console.log("Deleted data:", data);
    console.log("Delete error:", error);
}

testDelete();
