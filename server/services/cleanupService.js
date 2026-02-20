const supabase = require('../config/supabase');

/**
 * Cleanup Service
 * Automatically deletes posts and associated media older than 1 hour.
 */
const cleanupOldMedia = async () => {
    console.log('[Cleanup Service] Starting daily cleanup check...');

    try {
        // 1. Calculate the date 1 hour ago
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

        // 2. Fetch posts older than 1 hour
        const { data: oldPosts, error: fetchError } = await supabase
            .from('posts')
            .select('id, media_url, media_type, created_at')
            .lt('created_at', oneHourAgo.toISOString());

        if (fetchError) {
            console.error('[Cleanup Service] Error fetching old posts:', fetchError.message);
            return;
        }

        if (!oldPosts || oldPosts.length === 0) {
            console.log('[Cleanup Service] No posts older than 1 hour found.');
            return;
        }

        console.log(`[Cleanup Service] Found ${oldPosts.length} posts to delete.`);

        let deletedCount = 0;
        let storageErrors = 0;

        for (const post of oldPosts) {
            if (post.media_url) {
                try {
                    const urlParts = post.media_url.split('/');
                    const fileName = urlParts[urlParts.length - 1];

                    if (fileName) {
                        const { error: storageError } = await supabase.storage
                            .from('media')
                            .remove([fileName]);

                        if (storageError) {
                            console.warn(`[Cleanup Service] Failed to delete file ${fileName}:`, storageError.message);
                            storageErrors++;
                        }
                    }
                } catch (e) {
                    console.error(`[Cleanup Service] Error processing file url ${post.media_url}`, e);
                }
            }

            const { error: dbError } = await supabase
                .from('posts')
                .delete()
                .eq('id', post.id);

            if (dbError) {
                console.error(`[Cleanup Service] Failed to delete post ${post.id} from DB:`, dbError.message);
            } else {
                deletedCount++;
            }
        }

        console.log(`[Cleanup Service] Cleanup complete. Deleted ${deletedCount} posts. Storage errors: ${storageErrors}`);

    } catch (error) {
        console.error('[Cleanup Service] Unexpected error:', error);
    }
};

module.exports = { cleanupOldMedia };
