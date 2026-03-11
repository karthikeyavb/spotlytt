require('dotenv').config({ path: 'c:\\spotlight\\server\\.env' });
const https = require('https');

const postData = JSON.stringify({
    user_id: '74d1b79a-7acb-4b1c-aab4-a9f4536cbf44',
    title: 'Restored Old Video',
    description: 'Restored older video from storage that was unlinked.',
    skill_category: 'Restored',
    tags: [],
    media_type: 'video',
    media_url: 'https://zhmfbohdxzbhsbqbvfod.supabase.co/storage/v1/object/public/media/media_1771865544310.webm',
    video_url: 'https://zhmfbohdxzbhsbqbvfod.supabase.co/storage/v1/object/public/media/media_1771865544310.webm'
});

const req = https.request({
    hostname: 'zhmfbohdxzbhsbqbvfod.supabase.co',
    path: '/rest/v1/posts',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer sb_publishable_ejHRW7CEhixlE_EQ521MSA_lIEddTam',
        'apikey': 'sb_publishable_ejHRW7CEhixlE_EQ521MSA_lIEddTam',
        'Prefer': 'return=representation'
    }
}, (res) => {
    let d='';
    res.on('data', c=>d+=c);
    res.on('end', ()=>console.log("Restore response:", d));
});
req.write(postData);
req.end();
