require('dotenv').config();
const supabase = require('./config/supabase');

async function testDeleteFlow() {
    const postId = 'dbab2b5a-1725-4a11-a89e-26fbec28a7b0'; // Let's try to find another post. Wait, I will just pick a post id.
    const { data: fetchPost } = await supabase.from('posts').select('*').limit(1).single();
    if (!fetchPost) return console.log("No posts.");

    console.log("Found post:", fetchPost.id);
    const post = fetchPost;

    // Simulate storage deletion logic
    if (post.media_url) {
        try {
            let filePath = null;
            const url = post.media_url;
            console.log("Original URL:", url);

            const mediaMatch = url.match(/\/media\/(.+)$/);
            if (mediaMatch && mediaMatch[1]) {
                filePath = mediaMatch[1];
                if (filePath.includes('?')) filePath = filePath.split('?')[0];
                filePath = decodeURIComponent(filePath);

                // Let's also split by ';' to ignore codecs

                console.log("filePath to delete:", filePath);
                const { data: removeData, error: removeError } = await supabase.storage
                    .from('media')
                    .remove([filePath]);

                if (removeError) {
                    console.log("Storage remove error:", removeError);
                } else {
                    console.log("Storage remove success:", removeData);
                }
            }
        } catch (storageErr) {
            console.log("storageErr:", storageErr);
        }
    }

    // Database deletion
    const { error: deleteError } = await supabase
        .from('posts')
        .delete()
        .eq('id', post.id)
        .select();

    if (deleteError) {
        console.log("deleteError:", deleteError);
    } else {
        console.log("Database deletion successful for", post.id);
    }
}
testDeleteFlow();
