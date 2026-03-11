const supabase = require('../config/supabase');
const { createAndEmitNotification } = require('./notificationController');

exports.getConversations = async (req, res) => {
    try {
        const { userId } = req.query; // In real app, from auth token

        // This is complex in Supabase without a view or RPC, but we can try to fetch
        // conversations where user is participant1 OR participant2
        const { data: conversations, error } = await supabase
            .from('conversations')
            .select(`
                *,
                p1:users!participant1_id(id, username, full_name, avatar_url),
                p2:users!participant2_id(id, username, full_name, avatar_url),
                messages(content, created_at, is_read)
            `)
            .or(`participant1_id.eq.${userId},participant2_id.eq.${userId}`)
            .order('last_message_at', { ascending: false });

        if (error) throw error;

        // Transform to friendly format
        const formatted = conversations.map(c => {
            const otherUser = c.participant1_id === userId ? c.p2 : c.p1;
            const lastMsg = c.messages && c.messages.length > 0
                ? c.messages.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0]
                : { content: 'No messages yet', created_at: c.last_message_at };

            return {
                id: c.id,
                name: otherUser?.full_name || 'Unknown',
                avatar: otherUser?.avatar_url,
                partnerId: otherUser?.id, // Add this
                partnerUsername: otherUser?.username,
                lastMessage: lastMsg.content,
                time: lastMsg.created_at,
                unread: 0 // Mock unread count logic for now
            };
        });

        res.json(formatted);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getMessages = async (req, res) => {
    try {
        const { conversationId } = req.params;

        const { data: messages, error } = await supabase
            .from('messages')
            .select(`
                *,
                sender:users(full_name)
            `)
            .eq('conversation_id', conversationId)
            .order('created_at', { ascending: true });

        if (error) throw error;

        res.json(messages);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.sendMessage = async (req, res) => {
    try {
        const { conversationId } = req.params;
        const { senderId, content } = req.body;

        const { data: message, error } = await supabase
            .from('messages')
            .insert([
                { conversation_id: conversationId, sender_id: senderId, content }
            ])
            .select()
            .single();

        if (error) throw error;

        // Update conversation last_message_at
        const { data: conv } = await supabase
            .from('conversations')
            .update({ last_message_at: new Date() })
            .eq('id', conversationId)
            .select()
            .single();

        // Emit Socket Event for message
        const io = req.app.get('io');
        io.to(conversationId).emit('receive_message', message);

        // Notify recipient
        if (conv) {
            const recipientId = conv.participant1_id === senderId ? conv.participant2_id : conv.participant1_id;
            const { data: sender } = await supabase.from('users').select('full_name').eq('id', senderId).single();
            await createAndEmitNotification(
                io,
                recipientId,
                'message',
                'New Message',
                `${sender?.full_name || 'Someone'} sent you a new message`,
                senderId,
                conversationId
            );
        }

        res.status(201).json(message);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.createConversation = async (req, res) => {
    try {
        const { participant1Id, participant2Id } = req.body;

        // Check if exists
        const { data: existing, error: fetchError } = await supabase
            .from('conversations')
            .select('id')
            .or(`and(participant1_id.eq.${participant1Id},participant2_id.eq.${participant2Id}),and(participant1_id.eq.${participant2Id},participant2_id.eq.${participant1Id})`)
            .single();

        if (existing) {
            return res.json(existing);
        }

        // Create new
        const { data: newConv, error: createError } = await supabase
            .from('conversations')
            .insert([{ participant1_id: participant1Id, participant2_id: participant2Id }])
            .select()
            .single();

        if (createError) throw createError;

        res.status(201).json(newConv);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};
