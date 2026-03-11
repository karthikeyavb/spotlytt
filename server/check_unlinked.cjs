// Since our standard check_storage_full had issues, we'll try a simpler DB query
require('dotenv').config({ path: 'c:\\spotlight\\server\\.env' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkOldPosts() {
    console.log("Fetching all storage files in 'media' bucket...");
    const { data: files, error: storageErr } = await supabase.storage.from('media').list('', { limit: 100, sortBy: { column: 'created_at', order: 'asc' } });
    
    if (storageErr) {
        console.error("Storage Error:", storageErr);
        return;
    }
    
    console.log(`Initial files count: ${files.length}`);
    const webmFiles = files.filter(f => f.name.endsWith('.webm'));
    console.log(`WebM Video Files Count: ${webmFiles.length}`);
    
    const { data: posts, error: dbErr } = await supabase.from('posts').select('id, user_id, title, media_url, created_at');
    if (dbErr) {
        console.error("DB Error:", dbErr);
        return;
    }
    
    console.log(`Total Posts in DB: ${posts.length}`);
    let unlinkedFiles = [];
    webmFiles.forEach(f => {
        const isLinked = posts.some(p => p.media_url && p.media_url.includes(f.name));
        if (!isLinked) {
            unlinkedFiles.push(f);
        }
    });
    
    console.log("\n--- UNLINKED FILES ---");
    unlinkedFiles.forEach(f => {
        console.log(`File: ${f.name}, Created: ${f.created_at}`);
    });
    
    // Now let's try to restore the oldest unlinked file assuming it is the "many days back" one
    if (unlinkedFiles.length > 0) {
        const oldestMissingFile = unlinkedFiles[0];
        console.log(`\nWill attempt to restore: ${oldestMissingFile.name}`);
        const mediaUrl = `${supabaseUrl}/storage/v1/object/public/media/${oldestMissingFile.name}`;
        
        // Find a suitable user to assign to. We'll use the user who requested the previous restoration (74d1b79a-...).
        const targetUserId = '74d1b79a-7acb-4b1c-aab4-a9f4536cbf44'; 
        
        fs.writeFileSync('c:\\spotlight\\server\\restore_old_video.cjs', `
require('dotenv').config({ path: 'c:\\\\spotlight\\\\server\\\\.env' });
const { createClient } = require('@supabase/supabase-js');
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function restore() {
    const mediaUrl = '${mediaUrl}';
    const { data, error } = await supabase.from('posts').insert([{
        user_id: '${targetUserId}',
        title: 'Restored Old Video',
        description: 'Restored older video from storage that was unlinked.',
        skill_category: 'Restored',
        tags: [],
        media_type: 'video',
        media_url: mediaUrl,
        video_url: mediaUrl,
        file_size: ${oldestMissingFile.metadata?.size || 0}
    }]).select().single();
    
    if (error) console.error("Restore failed:", error);
    else console.log("Success! Restored post ID:", data.id);
}
restore();
        `);
        console.log("\nCreated c:\\spotlight\\server\\restore_old_video.cjs. You can run it if this is the correct video.");
    }
}

checkOldPosts();
