async function fetchPosts() {
    try {
        const res = await fetch('http://localhost:5000/api/posts');
        if (!res.ok) {
            console.error("API Error:", res.status, await res.text());
            return;
        }
        const posts = await res.json();
        console.log(`Found ${posts.length} posts.`);
        posts.slice(0, 10).forEach(p => {
            console.log(`ID: ${p.id}, user: ${p.user_id}, type: ${p.media_type}, url: ${p.media_url ? 'Yes' : 'No'}, skill: ${p.skill_category}`);
        });

        // Any recent posts without user_id?
        const invalid = posts.filter(p => !p.user_id);
        console.log(`Posts without user_id: ${invalid.length}`);
    } catch (e) {
        console.error("Fetch failed:", e.message);
    }
}
fetchPosts();
