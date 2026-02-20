require('dotenv').config();
const supabase = require('./config/supabase');

async function testPost() {
    try {
        // 1. Get a user
        const { data: users, error: userError } = await supabase
            .from('users')
            .select('id')
            .limit(1);

        if (userError || !users || users.length === 0) {
            console.error("No users found to create post for.");
            return;
        }

        const userId = users[0].id;
        console.log("Using user ID:", userId);

        // 2. Create a post
        const { data: post, error: createError } = await supabase
            .from('posts')
            .insert([
                {
                    user_id: userId,
                    title: 'Test Post',
                    description: 'Test Description',
                    skill_category: 'Testing',
                    media_type: 'video',
                    video_url: 'http://example.com/video.mp4'
                }
            ])
            .select()
            .single();

        if (createError) {
            console.error("Error creating post:", createError);
            return;
        }

        console.log("Created post:", post);
        console.log("Created post user_id:", post.user_id);

        // 3. Fetch all posts (like getAll API)
        const { data: posts, error: fetchError } = await supabase
            .from('posts')
            .select('*, user:users!posts_user_id_fkey(full_name)')
            .order('created_at', { ascending: false })
            .limit(1);

        if (fetchError) {
            console.error("Error fetching posts:", fetchError);
            return;
        }

        if (posts.length > 0) {
            console.log("\nFetched post keys:", Object.keys(posts[0]));
            console.log("Fetched post user_id:", posts[0].user_id);
            console.log("Fetched post user object:", posts[0].user);
        }

        // Cleanup
        await supabase.from('posts').delete().eq('id', post.id);

    } catch (err) {
        console.error("Script error:", err);
    }
}

testPost();
