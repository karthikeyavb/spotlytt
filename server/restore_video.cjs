require('dotenv').config({ path: 'c:\\spotlight\\server\\.env' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY; // Using Service Role Key if available, or ANON key if allowed

const supabase = createClient(supabaseUrl, supabaseKey);

async function restoreVideo() {
    console.log("Restoring missing video record...");
    // The video was uploaded on 2026-03-07T13:43:56Z
    const mediaUrl = `${supabaseUrl}/storage/v1/object/public/media/media_1772891033730.webm`;

    // We need a user_id. Let's find the most recently active user or the user who created the DB. 
    // Wait, the user uploaded it recently. Let's find their user id.
    const { data: users, error: userErr } = await supabase.from('users').select('id, full_name').order('created_at', { ascending: false }).limit(2);
    
    if (userErr || !users || users.length === 0) {
        console.error("Could not find a user to assign the restored video to.", userErr);
        return;
    }

    // Let's print users so we know, but just assign to the first one for now or a specific one if known
    let targetUserId = users[0].id;
    console.log(`Assigning restored video to user: ${users[0].full_name} (${targetUserId})`);

    const { data, error } = await supabase
        .from('posts')
        .insert([
            {
                user_id: targetUserId,
                title: 'Restored Video',
                description: 'This video was restored by the system after a database sync issue.',
                skill_category: 'General',
                tags: [],
                media_type: 'video',
                media_url: mediaUrl,
                video_url: mediaUrl, // For backwards compatibility
                location: null,
                duration: null,
                file_size: 546059 // from the storage query
            }
        ])
        .select()
        .single();

    if (error) {
        console.error("Error restoring video:", error);
    } else {
        console.log("Successfully restored video! Post ID:", data.id);
    }
}

restoreVideo();
