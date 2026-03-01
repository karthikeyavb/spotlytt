require('dotenv').config();
const supabase = require('./config/supabase.js');

async function testQuery() {
    const { data: posts, error: postsError } = await supabase
        .from('posts')
        .select(`
            *,
            user:users!posts_user_id_fkey(full_name, avatar_url, role)
        `)
        .neq('media_type', 'audio')
        .order('created_at', { ascending: false });
    console.log("Posts Error:", postsError);

    const { data: notifs, error: notifsError } = await supabase
        .from('notifications')
        .select(`
            *,
            from_user:users!from_user_id(id, full_name, avatar_url)
        `)
        .eq('user_id', '260c2920-becc-49db-a9e8-5165eb4255f0')
        .order('created_at', { ascending: false })
        .limit(50);
    console.log("Notif Error:", notifsError);
}

testQuery();
