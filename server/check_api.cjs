const async = require('async');

async function checkAPI() {
    try {
        const res = await fetch('http://localhost:5000/api/posts');
        const posts = await res.json();
        const deletedIds = ['2cdded9c-b174-4b47-b3c6-dc5bb2faee79']; // example ID we might see in logs

        console.log(`Currently there are ${posts.length} active posts in the API.`);
        
        // Unfortunately fetch API via the app server only returns active posts since it filters them.
        // We'll have to read from standard output or logs.
    } catch (e) {
        console.error(e);
    }
}
checkAPI();
