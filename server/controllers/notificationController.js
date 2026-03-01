const supabase = require('../config/supabase');

/**
 * Helper to create and emit a notification.
 * @param {object} io - Socket.io instance
 * @param {string} userId - Recipient user ID (who receives the notification)
 * @param {string} type - Notification type (e.g., 'follow', 'post', 'comment', 'message', 'job')
 * @param {string} title - Notification title
 * @param {string} message - Notification text
 * @param {string} [fromUserId] - User ID of the person who triggered this
 * @param {string} [referenceId] - Related entity ID (post ID, job ID, etc.)
 */
const createAndEmitNotification = async (io, userId, type, title, message, fromUserId = null, referenceId = null) => {
    try {
        const { data: notification, error } = await supabase
            .from('notifications')
            .insert([{
                user_id: userId,
                type,
                title,
                message,
                from_user_id: fromUserId,
                reference_id: referenceId,
                is_read: false
            }])
            .select(`
                *,
                from_user:users!from_user_id(id, full_name, avatar_url)
            `)
            .single();

        if (error) {
            console.error('Error inserting notification to DB:', error);
            return;
        }

        // Emit real-time in-app notification via Socket.io
        if (io) {
            io.to(userId).emit('new_notification', notification);
        }

        // EmailJS code removed to avoid sending OTP emails for all notifications

    } catch (err) {
        console.error('Failed to create notification:', err);
    }
};

exports.createAndEmitNotification = createAndEmitNotification;

exports.getNotifications = async (req, res) => {
    try {
        const { userId } = req.params;

        const { data: notifications, error } = await supabase
            .from('notifications')
            .select(`
                *,
                from_user:users!from_user_id(id, full_name, avatar_url)
            `)
            .eq('user_id', userId)
            .order('created_at', { ascending: false })
            .limit(50);

        if (error) throw error;

        res.json(notifications);
    } catch (err) {
        console.error(err);
        require('fs').appendFileSync(require('path').join(__dirname, '../debug.log'), `\n[ERROR] /api/notifications: ${err.message}\n${err.stack}\n`);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.markAsRead = async (req, res) => {
    try {
        const { id } = req.params;

        const { data, error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        res.json(data);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.markAllAsRead = async (req, res) => {
    try {
        const { userId } = req.params;

        const { error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('user_id', userId)
            .eq('is_read', false);

        if (error) throw error;

        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteNotification = async (req, res) => {
    try {
        const { id } = req.params;

        const { error } = await supabase
            .from('notifications')
            .delete()
            .eq('id', id);

        if (error) throw error;

        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteAllNotifications = async (req, res) => {
    try {
        const { userId } = req.params;

        const { error } = await supabase
            .from('notifications')
            .delete()
            .eq('user_id', userId);

        if (error) throw error;

        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};
