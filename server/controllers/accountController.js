const supabase = require('../config/supabase');
const bcrypt = require('bcrypt');

// Submit a query/feedback
exports.submitQuery = async (req, res) => {
    try {
        const { userId, userEmail, subject, message } = req.body;

        if (!userEmail || !subject || !message) {
            return res.status(400).json({ message: 'Subject and message are required' });
        }

        const { data, error } = await supabase
            .from('queries')
            .insert([{
                user_id: userId || null,
                user_email: userEmail,
                subject,
                message
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({ message: 'Query submitted successfully', query: data });
    } catch (err) {
        console.error("Submit Query Error:", err);
        res.status(500).json({ message: 'Failed to submit query' });
    }
};

// Delete user account
exports.deleteAccount = async (req, res) => {
    try {
        const { userId, email, password } = req.body;

        if (!userId || !email || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Verify user credentials
        const { data: user, error: fetchError } = await supabase
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();

        if (fetchError || !user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Verify email matches
        if (user.email !== email) {
            return res.status(400).json({ message: 'Email does not match your account' });
        }

        // Verify password with bcrypt
        const passwordMatch = await bcrypt.compare(password, user.password_hash);
        if (!passwordMatch) {
            return res.status(400).json({ message: 'Incorrect password' });
        }

        // Delete user's comments
        await supabase.from('comments').delete().eq('user_id', userId);

        // Delete user's likes
        await supabase.from('likes').delete().eq('user_id', userId);

        // Delete user's post views
        await supabase.from('post_views').delete().eq('user_id', userId);

        // Delete user's notifications (both sent and received)
        await supabase.from('notifications').delete().or(`user_id.eq.${userId},from_user_id.eq.${userId}`);

        // Delete user's messages
        await supabase.from('messages').delete().eq('sender_id', userId);

        // Delete user's conversations
        await supabase.from('conversations').delete().or(`participant1_id.eq.${userId},participant2_id.eq.${userId}`);

        // Delete user's applications
        await supabase.from('applications').delete().eq('applicant_id', userId);

        // Delete user's posts
        await supabase.from('posts').delete().eq('user_id', userId);

        // Delete user's follows
        await supabase.from('follows').delete().or(`follower_id.eq.${userId},following_id.eq.${userId}`);

        // Delete user's queries
        await supabase.from('queries').delete().eq('user_id', userId);

        // Finally, delete the user account
        const { error: deleteError } = await supabase
            .from('users')
            .delete()
            .eq('id', userId);

        if (deleteError) {
             console.error("Delete user error:", deleteError);
             return res.status(500).json({ message: 'Failed to delete user record. Dependencies might still exist.' });
        }

        res.json({ message: 'Account deleted successfully' });
    } catch (err) {
        console.error("Delete Account Error:", err);
        res.status(500).json({ message: 'Failed to delete account' });
    }
};
