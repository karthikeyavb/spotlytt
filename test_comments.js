const fetch = require('node-fetch');

const API_URL = 'http://localhost:5000/api/posts';
const postId = '41b5e2fa-014a-4586-a3d4-320d61c64002'; // UUID from error log

async function testVideoComments() {
    try {
        console.log(`Testing GET ${API_URL}/${postId}/comments`);
        const res = await fetch(`${API_URL}/${postId}/comments`);
        console.log('Status:', res.status);
        if (res.ok) {
            const data = await res.json();
            console.log('Data:', data);
        } else {
            console.log('Error Text:', await res.text());
        }
    } catch (err) {
        console.error('Fetch error:', err);
    }
}

testVideoComments();
