require('dotenv').config({ path: 'c:\\spotlight\\server\\.env' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function restoreCorrectVideo() {
    const userId = "8decc733-f80e-4635-868c-7cc1644bbb30";
    const mediaName = "media_1772187340964.webm";
    const creationDate = "2026-02-27T10:15:44.119Z"; // from our previous list
    
    // Attempt 1: reconstruct the row directly 
    const bucketUrl = `${process.env.SUPABASE_URL}/storage/v1/object/public/media/${mediaName}`;

    console.log("Restoring exact video for Parag...");
    
    // omit is_flagged
    const { data: post, error } = await supabase.from('posts').insert([{
        user_id: userId,
        title: 'Communication Skill',
        description: 'Welcome to Spotlytt, A skill discovery platform for professionals to show your skills through videos and audios. Let people see what you really can do.',
        skill_category: 'Communication',
        tags: [],
        media_type: 'video',
        media_url: bucketUrl,
        video_url: bucketUrl,
        views_count: 30, // forced
        likes_count: 0,
        comments_count: 0,
        created_at: creationDate // keep the original sequence
    }]).select().single();
    
    if (error) {
        console.error("Failed to insert:", error);
    } else {
        console.log("SUCCESSFULLY RESTORED POST ID:", post.id);
    }
}

restoreCorrectVideo();
