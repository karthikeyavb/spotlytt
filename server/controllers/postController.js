const supabase = require('../config/supabase');

exports.getAllPosts = async (req, res) => {
    try {
        const { data: posts, error } = await supabase
            .from('posts')
            .select(`
                *,
                user:users!posts_user_id_fkey(full_name, avatar_url, role)
            `)
            .order('created_at', { ascending: false });

        if (error) throw error;

        // Transform data to match frontend expectations if necessary
        const formattedPosts = posts.map(post => ({
            ...post,
            user: post.user?.full_name || 'Unknown User',
            role: post.user?.role || 'User',
            avatar: post.user?.avatar_url,
            // Add other transformations if needed
        }));

        res.json(formattedPosts);
    } catch (err) {
        console.error(err);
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
                user:users!posts_user_id_fkey(full_name, avatar_url, role)
            `)
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) throw error;

        const formattedPosts = posts.map(post => ({
            ...post,
            user: post.user?.full_name || 'Unknown User',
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
                    location: req.body.location
                }
            ])
            .select()
            .single();

        if (error) throw error;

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
        // Ensure post.user_id and userId are compared correctly (both strings or both authorized types)
        if (String(post.user_id) !== String(userId)) {
            return res.status(403).json({ message: 'Unauthorized: You can only delete your own posts' });
        }

        // 3. Delete from Storage if media_url exists
        if (post.media_url) {
            try {
                // Better path extraction: matches ".../media/<PATH>"
                // Assumes bucket name is 'media' as reflected in the URL
                const match = post.media_url.match(/\/media\/(.+)$/);

                if (match && match[1]) {
                    let filePath = match[1];
                    // Handle query params
                    if (filePath.includes('?')) filePath = filePath.split('?')[0];

                    filePath = decodeURIComponent(filePath);

                    console.log(`Attempting to delete file: ${filePath}`);

                    const { error } = await supabase.storage
                        .from('media')
                        .remove([filePath]);

                    if (error) {
                        console.error("Storage delete error:", error);
                    } else {
                        console.log("Storage delete success for:", filePath);
                    }
                } else {
                    console.warn("Could not extract file path from URL:", post.media_url);
                }
            } catch (storageErr) {
                console.warn("Storage delete exception:", storageErr);
            }
        }

        // 4. Delete from Database
        const { error: deleteError } = await supabase
            .from('posts')
            .delete()
            .eq('id', postId);

        if (deleteError) throw deleteError;

        res.json({ success: true, message: 'Post deleted successfully' });
    } catch (err) {
        console.error("Delete Post Error:", err);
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
        const formattedComments = data.map(c => ({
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

        res.status(201).json(data);
    } catch (err) {
        console.error("Add Comment Error:", err);
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};
