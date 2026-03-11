require('dotenv').config({ path: 'c:\\spotlight\\server\\.env' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function generateSignedUrls() {
    const videos = [
        { name: 'media_1772083700341.webm', created_at: '2026-02-26 (05:28)' },
        { name: 'media_1772181826286.webm', created_at: '2026-02-27 (08:43)' },
        { name: 'media_1772186950685.webm', created_at: '2026-02-27 (10:09)' },
        { name: 'media_1772187340964.webm', created_at: '2026-02-27 (10:15)' },
        { name: 'media_1772638568596.webm', created_at: '2026-03-04 (15:36)' },
        { name: 'media_1772891033730.webm', created_at: '2026-03-07 (13:43)' }
    ];

    const signedVideos = [];
    
    for (const v of videos) {
        // Option 1: Try public URL structure
        const publicUrl = supabase.storage.from('media').getPublicUrl(v.name).data.publicUrl;
        
        // Option 2: Try creating a signed URL valid for 1 hour
        const { data, error } = await supabase.storage.from('media').createSignedUrl(v.name, 3600);
        
        signedVideos.push({
            ...v,
            url: data ? data.signedUrl : publicUrl
        });
    }

    const html = `<!DOCTYPE html>
<html>
<head>
    <title>Missing Videos</title>
    <style>
        body { font-family: sans-serif; background: #f0f0f0; margin: 2rem; }
        .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1rem; }
        .card { background: white; padding: 1rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        video { width: 100%; height: auto; border-radius: 4px; background: black; }
        pre { font-size: 0.8rem; background: #eee; padding: 0.5rem; overflow-x: auto; }
    </style>
</head>
<body>
    <h1>Which video is it?</h1>
    <p>Please look at these orphaned videos from the database and tell me the Date/Time of the correct one.</p>
    <div class="grid" id="grid">
        ${signedVideos.map(v => `
        <div class="card">
            <h3>${v.created_at}</h3>
            <video src="${v.url}" controls preload="metadata"></video>
            <p><strong>Filename:</strong> ${v.name}</p>
        </div>
        `).join('')}
    </div>
</body>
</html>`;

    fs.writeFileSync('c:\\spotlight\\missing_videos.html', html);
    console.log("Updated c:\\spotlight\\missing_videos.html with valid URLs");
}

generateSignedUrls();
