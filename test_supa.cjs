require('dotenv').config();
const supabase = require('./server/config/supabase.js');

async function testQuery() {
    const { data: posts, error: postsError } = await supabase
        .from('posts')
        .select(`*, user:users!posts_user_id_fkey(full_name, avatar_url, role)`)
        .limit(1);
    console.log("Posts Error:", postsError);
    if (!postsError) console.log("Posts OK");

    const { data: notifs, error: notifsError } = await supabase
        .from('notifications')
        .select(`*, from_user:users!from_user_id(id, full_name, avatar_url)`)
        .limit(1);
    console.log("Notif Error:", notifsError);
    if (!notifsError) console.log("Notifs OK");
}

testQuery();
