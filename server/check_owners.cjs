require('dotenv').config({ path: 'c:\\spotlight\\server\\.env' });
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
const https = require('https');

async function findOwners() {
    const paragId = "8decc733-f80e-4635-868c-7cc1644bbb30";
    
    const reqOptions = {
        hostname: process.env.SUPABASE_URL.replace('https://', ''),
        path: '/storage/v1/object/list/media',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.SUPABASE_KEY}`,
            'apikey': process.env.SUPABASE_KEY
        }
    };

    const req = https.request(reqOptions, (res) => {
        let data = '';
        res.on('data', d => data += d);
        res.on('end', async () => {
            let files = JSON.parse(data);
            if (!Array.isArray(files) && files.data) files = files.data;
            const webmFiles = files.filter(f => f.name && f.name.endsWith('.webm'));
            
            const { data: posts } = await supabase.from('posts').select('media_url');
            const unlinked = webmFiles.filter(f => !posts.some(p => p.media_url && p.media_url.includes(f.name)));
            
            console.log("Unlinked files:");
            unlinked.forEach(f => {
                console.log(`- ${f.name} | Created: ${f.created_at} | Owner: ${f.owner}`);
            });
            
            const paragFiles = unlinked.filter(f => f.owner === paragId);
            console.log("\\nFiles owned by Parag:", paragFiles);
            
            if (paragFiles.length > 0) {
                console.log("\\nWe found Parag's video! To restore, we will use:", paragFiles[0].name);
            } else {
                console.log("\\nCould not find any unlinked files specifically owned by Parag Soni. Are we sure it was the outlook.com account? Or maybe owner ID isn't set?");
            }
        });
    });

    req.write(JSON.stringify({
        prefix: '',
        limit: 100,
        offset: 0,
        sortBy: { column: 'created_at', order: 'asc' }
    }));
    req.end();
}
findOwners();
