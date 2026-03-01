const supabase = require('./server/config/supabase');

async function testQuery() {
    const { data, error } = await supabase
        .from('posts')
        .select(`*, user:users!posts_user_id_fkey(full_name, avatar_url, role)`)
        .limit(1);
    console.log("Posts Error:", error);

    const { data: n, error: ne } = await supabase
        .from('notifications')
        .select(`*, from_user:users!from_user_id(id, full_name, avatar_url)`)
        .limit(1);
    console.log("Notif Error:", ne);
}

testQuery();
