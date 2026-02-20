async function testEndpoint() {
    const url = 'http://localhost:5000/api/users';
    console.log(`Testing GET ${url}...`);
    try {
        const res = await fetch(url);
        console.log(`Status: ${res.status}`);

        if (res.status === 200) {
            const data = await res.json();
            console.log(`Success! Got ${data.length} users.`);
        } else {
            console.log('Response body peek:', await res.text());
        }
    } catch (e) {
        console.error('Fetch failed:', e.message);
    }
}

testEndpoint();
