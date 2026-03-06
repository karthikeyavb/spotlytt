const supabase = require('../config/supabase');
const { createAndEmitNotification } = require('./notificationController');

exports.getAllPosts = async (req, res) => {
    try {
        const { data: posts, error } = await supabase
            .from('posts')
            .select(`
                *,
                user:users!posts_user_id_fkey(full_name, avatar_url, role, username)
            `)
            .neq('media_type', 'audio')
            .order('created_at', { ascending: false });

        if (error) throw error;

        // Transform data to match frontend expectations if necessary
        const formattedPosts = posts.map(post => ({
            ...post,
            user: post.user?.full_name || 'Unknown User',
            username: post.user?.username || '',
            role: post.user?.role || 'User',
            avatar: post.user?.avatar_url,
            // Add other transformations if needed
        }));

        res.json(formattedPosts);
    } catch (err) {
        console.error(err);
        require('fs').appendFileSync(require('path').join(__dirname, '../debug.log'), `\n[ERROR] /api/posts: ${err.message}\n${err.stack}\n`);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getPostsByUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const { data: posts, error } = await supabase
            .from('posts')
            .select(`
                *,
                user:users!posts_user_id_fkey(full_name, avatar_url, role, username)
            `)
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) throw error;

        const formattedPosts = posts.map(post => ({
            ...post,
            user: post.user?.full_name || 'Unknown User',
            username: post.user?.username || '',
            role: post.user?.role || 'User',
            avatar: post.user?.avatar_url,
        }));

        res.json(formattedPosts);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.createPost = async (req, res) => {
    try {
        const { userId, title, description, skillCategory, tags } = req.body;
        // In a real app userId comes from auth token

        const { data: post, error } = await supabase
            .from('posts')
            .insert([
                {
                    user_id: userId,
                    title,
                    description,
                    skill_category: skillCategory,
                    tags,
                    media_type: req.body.mediaType || 'video',
                    media_url: req.body.mediaUrl,
                    video_url: req.body.mediaUrl, // Keep for backward compatibility
                    location: req.body.location || null,
                    duration: req.body.duration || null,
                    file_size: req.body.fileSize || null
                }
            ])
            .select()
            .single();

        if (error) throw error;

        // Fetch poster details
        const { data: poster } = await supabase.from('users').select('full_name').eq('id', userId).single();

        // Notify all followers
        const { data: followers } = await supabase
            .from('follows')
            .select('follower_id')
            .eq('following_id', userId)
            .eq('status', 'accepted');

        if (followers && followers.length > 0) {
            const io = req.app.get('io');

            // Execute all notifications concurrently so it doesn't block the request for too long
            const notificationPromises = followers.map(f =>
                createAndEmitNotification(
                    io,
                    f.follower_id,
                    'post',
                    'New Skill Video',
                    `${poster?.full_name || 'Someone you follow'} uploaded a new skill video`,
                    userId,
                    post.id
                ).catch(err => {
                    console.error(`Failed to send notification to follower ${f.follower_id}:`, err);
                })
            );

            // Use allSettled so one failed notification doesn't reject the whole batch
            // We await it here so the serverless function doesn't exit before sending them, 
            // but they run concurrently now.
            await Promise.allSettled(notificationPromises);
        }

        res.status(201).json(post);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.likePost = async (req, res) => {
    try {
        const { postId } = req.params;
        const { userId } = req.body;

        // Check if already liked
        const { data: existingLike } = await supabase
            .from('likes')
            .select('*')
            .match({ user_id: userId, post_id: postId })
            .single();

        if (existingLike) {
            // Unlike
            await supabase
                .from('likes')
                .delete()
                .match({ user_id: userId, post_id: postId });

            // Decrement count
            // Note: Supabase doesn't have atomic increment/decrement easily without RPC 
            // or triggers. For simplicity, we just fetch + update.
            // A better way is a Postgres Function (RPC).

            // For now, let's just update the local count logic or use rpc if defined.
            // Let's assume we rely on client or fetch fresh count.
        } else {
            // Like
            await supabase
                .from('likes')
                .insert([{ user_id: userId, post_id: postId }]);

            // Notify post owner
            const { data: post } = await supabase.from('posts').select('user_id').eq('id', postId).single();
            if (post && post.user_id !== userId) {
                const { data: liker } = await supabase.from('users').select('full_name').eq('id', userId).single();
                const io = req.app.get('io');
                await createAndEmitNotification(
                    io,
                    post.user_id,
                    'like',
                    'New Like',
                    `${liker?.full_name || 'Someone'} liked your post`,
                    userId,
                    postId
                );
            }
        }

        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deletePost = async (req, res) => {
    try {
        const { postId } = req.params;
        // Check query params first (for DELETE requests), then body
        const userId = req.query.userId || req.body.userId;

        if (!userId) {
            return res.status(400).json({ message: 'User ID is required' });
        }

        // 1. Fetch post to get media_url
        const { data: post, error: fetchError } = await supabase
            .from('posts')
            .select('*')
            .eq('id', postId)
            .single();

        if (fetchError || !post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // 2. Verify ownership (unless admin)
        if (String(post.user_id) !== String(userId)) {
            return res.status(403).json({ message: 'Unauthorized: You can only delete your own posts' });
        }

        // 3. Delete from Storage if media_url exists
        if (post.media_url) {
            try {
                // Extract file path from the Supabase storage URL
                let filePath = null;
                const url = post.media_url;

                const mediaMatch = url.match(/\/media\/(.+)$/);
                if (mediaMatch && mediaMatch[1]) {
                    filePath = mediaMatch[1];
                    if (filePath.includes('?')) filePath = filePath.split('?')[0];
                    if (filePath.includes(';')) filePath = filePath.split(';')[0]; // Strip URL parameters like codecs=opus
                    filePath = decodeURIComponent(filePath);

                    const { data: removeData, error: removeError } = await supabase.storage
                        .from('media')
                        .remove([filePath]);

                    if (removeError) {
                        console.error('Storage remove error:', removeError);
                    } else {
                        console.log('Successfully removed from storage:', filePath, removeData);
                    }
                }
            } catch (storageErr) {
                console.error('Storage catch error:', storageErr);
            }
        } else {
            // No media_url
        }

        // 4. Delete from Database
        const { error: deleteError } = await supabase
            .from('posts')
            .delete()
            .eq('id', postId);

        if (deleteError) {
            throw deleteError;
        }

        res.json({ success: true, message: 'Post deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: `Server error: ${err.message}` });
    }
};

exports.getComments = async (req, res) => {
    try {
        const { postId } = req.params;

        // Fetch comments with user details via join
        const { data, error } = await supabase
            .from('comments')
            .select(`
                id,
                content,
                created_at,
                user:user_id (
                    full_name,
                    avatar_url
                )
            `)
            .eq('post_id', postId)
            .order('created_at', { ascending: true });

        if (error) throw error;

        // Format for frontend
        const formattedComments = (data || []).map(c => ({
            id: c.id,
            text: c.content,
            user: c.user?.full_name || 'Unknown',
            avatar: c.user?.avatar_url,
            time: new Date(c.created_at).toLocaleDateString() + ' ' + new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));

        res.json(formattedComments);
    } catch (err) {
        console.error("Get Comments Error:", err);
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

exports.addComment = async (req, res) => {
    try {
        const { postId } = req.params;
        const { userId, content } = req.body;

        if (!userId) return res.status(401).json({ message: 'User ID required' });
        if (!content || !content.trim()) {
            return res.status(400).json({ message: 'Comment content is required' });
        }

        const { data, error } = await supabase
            .from('comments')
            .insert([
                {
                    post_id: postId,
                    user_id: userId,
                    content
                }
            ])
            .select()
            .single();

        if (error) throw error;

        // Notify post owner
        const { data: post } = await supabase.from('posts').select('user_id').eq('id', postId).single();
        if (post && post.user_id !== userId) {
            const { data: commenter } = await supabase.from('users').select('full_name').eq('id', userId).single();
            const io = req.app.get('io');
            await createAndEmitNotification(
                io,
                post.user_id,
                'comment',
                'New Comment',
                `${commenter?.full_name || 'Someone'} commented on your post`,
                userId,
                postId
            );
        }

        res.status(201).json(data);
    } catch (err) {
        console.error("Add Comment Error:", err);
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

exports.incrementViews = async (req, res) => {
    try {
        const { postId } = req.params;
        const { userId } = req.body; // Extract user ID from request body

        // Fetch current views_count and user_id to prevent self-view counting
        const { data: post, error: fetchError } = await supabase
            .from('posts')
            .select('views_count, user_id')
            .eq('id', postId)
            .single();

        if (fetchError || !post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // If userId is provided, ensure they aren't the post's author
        if (userId && String(post.user_id) === String(userId)) {
            return res.json({ success: true, views_count: post.views_count || 0, ignored: true });
        }

        // If user is logged in, check if they've viewed this before
        if (userId) {
            const { data: existingView } = await supabase
                .from('post_views')
                .select('*')
                .match({ user_id: userId, post_id: postId })
                .maybeSingle();

            if (existingView) {
                // User has already viewed this, skip increment
                return res.json({ success: true, views_count: post.views_count || 0, ignored: true });
            }

            // Record this user's view
            await supabase
                .from('post_views')
                .insert([{ user_id: userId, post_id: postId }]);
        }

        // Increment
        const { error: updateError } = await supabase
            .from('posts')
            .update({ views_count: (post.views_count || 0) + 1 })
            .eq('id', postId);

        if (updateError) throw updateError;

        res.json({ success: true, views_count: (post.views_count || 0) + 1 });
    } catch (err) {
        console.error('Increment Views Error:', err);
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};
