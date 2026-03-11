require('dotenv').config({ path: 'c:\\spotlight\\server\\.env' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

async function findVideo() {
    const userId = "8decc733-f80e-4635-868c-7cc1644bbb30";
    
    // Check when the user was created
    const { data: user } = await supabase.from('users').select('created_at').eq('id', userId).single();
    if(user) console.log("User Created:", user.created_at);

    // List storage files
    const { data: files } = await supabase.storage.from('media').list();
    const webms = files.filter(f => f.name.endsWith('.webm'));

    // Filter unlinked webms
    const { data: posts } = await supabase.from('posts').select('media_url');
    const unlinked = webms.filter(f => !posts.some(p => p.media_url && p.media_url.includes(f.name)));
    
    unlinked.sort((a,b) => new Date(a.created_at) - new Date(b.created_at));
    unlinked.forEach(f => console.log(`Missing Video: ${f.name} (Created: ${f.created_at})`));
}

findVideo();
