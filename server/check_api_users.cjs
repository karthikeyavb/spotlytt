console.log("Checking API for users to find the correct one...");
async function checkUsers() {
    try {
        const res = await fetch('http://localhost:5000/api/users?currentUserId=74d1b79a-7acb-4b1c-aab4-a9f4536cbf44'); // using the idiot user ID as a base
        const users = await res.json();
        users.forEach(u => console.log(u.id, u.username, u.full_name));
        
        // Also fetch posts
        const postsRes = await fetch('http://localhost:5000/api/posts');
        const posts = await postsRes.json();
        
        console.log(`\nFound ${posts.length} API posts (not including audio)`);
        posts.forEach(p => console.log(p.id, "Title:", p.title, "Date:", p.created_at, "Media:", p.media_url ? p.media_url.substring(0, 50) + '...' : 'none'));
    } catch(e) {
        console.error(e);
    }
}
checkUsers();
