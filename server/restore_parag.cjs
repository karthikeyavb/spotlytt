require('dotenv').config({ path: 'c:\\spotlight\\server\\.env' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function restore() {
    const mediaUrl = process.env.SUPABASE_URL + '/storage/v1/object/public/media/media_1772037261906.webm';
    
    console.log("Restoring Parag's video...");
    const { data: post, error } = await supabase.from('posts').insert([{
        user_id: '8decc733-f80e-4635-868c-7cc1644bbb30',
        title: 'Restored Video',
        description: 'Restored video',
        skill_category: 'Restored',
        tags: [],
        media_type: 'video',
        media_url: mediaUrl,
        video_url: mediaUrl,
        views_count: 0,
        likes_count: 0
    }]).select().single();
    
    if (error) console.error(error);
    else console.log("Success!", post.id);
}
restore();
