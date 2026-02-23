const supabase = require('../config/supabase');
const { createAndEmitNotification } = require('./notificationController');

exports.getProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', id)
            .single();

        if (error) return res.status(404).json({ message: 'User not found' });

        if (error) return res.status(404).json({ message: 'User not found' });

        // Get counts
        const { count: followersCount } = await supabase
            .from('follows')
            .select('*', { count: 'exact', head: true })
            .eq('following_id', id);

        const { count: followingCount } = await supabase
            .from('follows')
            .select('*', { count: 'exact', head: true })
            .eq('follower_id', id);

        // Get media counts
        const { count: videosCount } = await supabase
            .from('posts')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', id)
            .eq('media_type', 'video');

        const { count: audiosCount } = await supabase
            .from('posts')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', id)
            .eq('media_type', 'audio');

        res.json({
            ...user,
            followers_count: followersCount || 0,
            following_count: followingCount || 0,
            videos_count: videosCount || 0,
            audios_count: audiosCount || 0
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        // Whitelist allowed fields to prevent abuse
        const allowedUpdates = [
            'username', 'first_name', 'last_name', 'email',
            'phone_number', 'country_code', 'city', 'country',
            'full_name', 'avatar_url', 'headline', 'location',
            'skills', 'experience', 'education', 'bio',
            'date_of_birth', 'website'
        ];

        const filteredUpdates = {};
        Object.keys(updates).forEach(key => {
            if (allowedUpdates.includes(key)) {
                filteredUpdates[key] = updates[key];
            }
        });

        const { data: user, error } = await supabase
            .from('users')
            .update(filteredUpdates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        res.json(user);
    } catch (err) {
        console.error("Update Profile Error:", err);
        res.status(500).json({ message: 'Server error' });
    }
}


exports.getAllUsers = async (req, res) => {
    try {
        const { currentUserId } = req.query; // If we want to exclude current user or show follow status

        let query = supabase.from('users').select('*');

        if (currentUserId) {
            query = query.neq('id', currentUserId);
        }

        const { data: users, error } = await query;

        if (error) throw error;

        res.json(users);
    } catch (err) {
        console.error("Get All Users Error:", err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.followUser = async (req, res) => {
    try {
        const { id: followingId } = req.params;
        const { followerId } = req.body;

        if (followingId === followerId) {
            return res.status(400).json({ message: "You cannot follow yourself" });
        }

        // Check if already following or requested
        const { data: existing, error: checkError } = await supabase
            .from('follows')
            .select('*')
            .match({ follower_id: followerId, following_id: followingId })
            .single();

        if (existing) {
            return res.status(400).json({ message: existing.status === 'accepted' ? "Already following" : "Request already sent" });
        }

        const { error } = await supabase
            .from('follows')
            .insert([{ follower_id: followerId, following_id: followingId, status: 'pending' }]); // Default to pending

        if (error) throw error;

        // Fetch follower details for the notification
        const { data: follower } = await supabase.from('users').select('full_name').eq('id', followerId).single();

        // Emit notification
        const io = req.app.get('io');
        await createAndEmitNotification(
            io,
            followingId,
            'follow',
            'New Follow Request',
            `${follower?.full_name || 'Someone'} requested to follow you`,
            followerId,
            followerId
        );

        res.json({ success: true, message: "Follow request sent" });
    } catch (err) {
        console.error("Follow Error:", err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.unfollowUser = async (req, res) => {
    try {
        const { id: followingId } = req.params;
        const { followerId } = req.query;

        if (!followerId) {
            return res.status(400).json({ message: "Follower ID required" });
        }

        const { error } = await supabase
            .from('follows')
            .delete()
            .match({ follower_id: followerId, following_id: followingId });

        if (error) throw error;

        res.json({ success: true, message: "Unfollowed successfully" });
    } catch (err) {
        console.error("Unfollow Error:", err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.getFollowStatus = async (req, res) => {
    try {
        const { id: targetUserId } = req.params;
        const { followerId } = req.query;

        if (!followerId) return res.json({ isFollowing: false, status: null });

        const { data, error } = await supabase
            .from('follows')
            .select('*')
            .match({ follower_id: followerId, following_id: targetUserId })
            .single();

        if (error && error.code !== 'PGRST116') throw error;

        res.json({
            isFollowing: data && data.status === 'accepted',
            status: data ? data.status : null
        });
    } catch (err) {
        console.error("Get Follow Status Error:", err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.getFollowRequests = async (req, res) => {
    try {
        const { id } = req.params; // User ID whose requests we are fetching

        const { data: requests, error } = await supabase
            .from('follows')
            .select(`
                *,
                follower:users!follows_follower_id_fkey(*)
            `)
            .eq('following_id', id)
            .eq('status', 'pending');

        if (error) throw error;

        res.json(requests);
    } catch (err) {
        console.error("Get Follow Requests Error:", err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.respondToFollowRequest = async (req, res) => {
    try {
        const { id } = req.params; // User ID (the one receiving the request)
        const { followerId, action } = req.body; // action: 'accept' or 'reject'

        if (!followerId || !action) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        if (action === 'accept') {
            const { error } = await supabase
                .from('follows')
                .update({ status: 'accepted' })
                .match({ follower_id: followerId, following_id: id });

            if (error) throw error;
            res.json({ success: true, message: "Request accepted" });
        } else if (action === 'reject') {
            const { error } = await supabase
                .from('follows')
                .delete()
                .match({ follower_id: followerId, following_id: id });

            if (error) throw error;
            res.json({ success: true, message: "Request rejected" });
        } else {
            res.status(400).json({ message: "Invalid action" });
        }
    } catch (err) {
        console.error("Respond Follow Request Error:", err);
        res.status(500).json({ message: "Server error" });
    }
};

exports.getConnections = async (req, res) => {
    try {
        const { id } = req.params;

        // Get followers (people who follow me)
        const { data: followers, error: followersError } = await supabase
            .from('follows')
            .select(`
                follower_id,
                users!follows_follower_id_fkey(id, full_name, avatar_url, headline),
                status
            `)
            .eq('following_id', id);
        // .eq('status', 'accepted'); // Allow all for now, or maybe just accepted? Let's allow all so they show up.

        if (followersError) throw followersError;

        // Get following (people I follow)
        const { data: following, error: followingError } = await supabase
            .from('follows')
            .select(`
                following_id,
                users!follows_following_id_fkey(id, full_name, avatar_url, headline),
                status
            `)
            .eq('follower_id', id);
        // .eq('status', 'accepted'); // Definitely allow all I follow, even if pending.

        if (followingError) throw followingError;

        // Combine and dedup
        const connectionsMap = new Map();

        followers.forEach(f => {
            if (f.users) {
                connectionsMap.set(f.users.id, f.users);
            }
        });

        following.forEach(f => {
            if (f.users) {
                connectionsMap.set(f.users.id, f.users);
            }
        });

        const connections = Array.from(connectionsMap.values());

        res.json(connections);
    } catch (err) {
        console.error("Get Connections Error:", err);
        res.status(500).json({ message: "Server error" });
    }
};
