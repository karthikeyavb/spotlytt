require('dotenv').config({ path: 'c:\\spotlight\\server\\.env' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkStorage() {
    console.log("Fetching ALL files from 'media' bucket...");
    const { data: files, error } = await supabase.storage.from('media').list('', {
        limit: 100,
        offset: 0,
        sortBy: { column: 'created_at', order: 'asc' } // Oldest first
    });

    if (error) {
        console.error("Storage Error:", error);
    } else {
        console.log(`Found ${files.length} files in storage.`);
        files.forEach(f => {
            console.log(`File: ${f.name}, Created: ${f.created_at}, Size: ${f.metadata?.size}`);
        });

        // Now fetch all posts from DB to see if any storage file is NOT in the DB
        const { data: posts, error: dbError } = await supabase.from('posts').select('id, media_url, title, created_at');
        if (dbError) {
             console.error("DB Error:", dbError);
             return;
        }

        console.log(`\nFound ${posts.length} posts in DB.`);
        
        console.log("\nFiles in storage missing from DB:");
        let missingFound = false;
        files.forEach(f => {
            // Check if any post's media_url contains this filename
            const isInDb = posts.some(p => p.media_url && p.media_url.includes(f.name));
            if (!isInDb && f.name !== '.emptyFolderPlaceholder') {
                console.log(`- MISSING FROM DB: ${f.name} (Created: ${f.created_at}, Size: ${f.metadata?.size})`);
                missingFound = true;
            }
        });

        if (!missingFound) {
            console.log("All storage files are mapped to a post in the DB (or are placeholders).");
        }
    }
}

checkStorage();
