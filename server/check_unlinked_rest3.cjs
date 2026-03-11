require('dotenv').config({ path: 'c:\\spotlight\\server\\.env' });
const https = require('https');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

const reqOptions = {
    hostname: supabaseUrl.replace('https://', ''),
    path: '/storage/v1/object/list/media',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseKey}`,
        'apikey': supabaseKey
    }
};

const req = https.request(reqOptions, (res) => {
    let data = '';
    res.on('data', d => data += d);
    res.on('end', () => {
        try {
            let files = JSON.parse(data);
            if (!Array.isArray(files) && files.data) files = files.data;
            
            if (!Array.isArray(files)) {
                console.error("Still not an array:", files);
                return;
            }
            const webmFiles = files.filter(f => f.name && f.name.endsWith('.webm'));
            console.log(`Found ${webmFiles.length} WebM files.`);
            
            const postReqOpt = {
                hostname: supabaseUrl.replace('https://', ''),
                path: '/rest/v1/posts?select=id,user_id,media_url,created_at',
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${supabaseKey}`,
                    'apikey': supabaseKey
                }
            };
            
            https.request(postReqOpt, (postRes) => {
                let postData = '';
                postRes.on('data', d => postData += d);
                postRes.on('end', () => {
                    const posts = JSON.parse(postData);
                    console.log(`Found ${posts.length} Posts.`);
                    
                    const unlinked = webmFiles.filter(f => !posts.some(p => p.media_url && p.media_url.includes(f.name)));
                    console.log(`\nFound ${unlinked.length} unlinked files in storage.`);
                    
                    unlinked.sort((a,b) => new Date(a.created_at) - new Date(b.created_at));
                    unlinked.forEach(f => console.log(`- ${f.name} (Created: ${f.created_at})`));
                    
                    if(unlinked.length > 0) {
                        const oldest = unlinked[0];
                        console.log(`\nOldest unlinked file to restore: ${oldest.name} created at ${oldest.created_at}`);
                        
                        const fs = require('fs');
                        const scriptContent = `require('dotenv').config({ path: 'c:\\\\spotlight\\\\server\\\\.env' });
const https = require('https');

const postData = JSON.stringify({
    user_id: '74d1b79a-7acb-4b1c-aab4-a9f4536cbf44',
    title: 'Restored Old Video',
    description: 'Restored older video from storage that was unlinked.',
    skill_category: 'Restored',
    tags: [],
    media_type: 'video',
    media_url: '${supabaseUrl}/storage/v1/object/public/media/${oldest.name}',
    video_url: '${supabaseUrl}/storage/v1/object/public/media/${oldest.name}'
});

const req = https.request({
    hostname: '${supabaseUrl.replace('https://', '')}',
    path: '/rest/v1/posts',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ${supabaseKey}',
        'apikey': '${supabaseKey}',
        'Prefer': 'return=representation'
    }
}, (res) => {
    let d='';
    res.on('data', c=>d+=c);
    res.on('end', ()=>console.log("Restore response:", d));
});
req.write(postData);
req.end();
`;
                        fs.writeFileSync('c:\\spotlight\\server\\restore_oldest.cjs', scriptContent);
                        console.log("Created c:\\spotlight\\server\\restore_oldest.cjs");
                    }
                });
            }).end();
            
        } catch(e) { console.error("Parse error", e); }
    });
});
req.write(JSON.stringify({
    prefix: '',
    limit: 100,
    offset: 0,
    sortBy: { column: 'created_at', order: 'asc' }
}));
req.on('error', e => console.error(e));
req.end();
