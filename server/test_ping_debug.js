async function testPing() {
    const url = 'http://localhost:5002/api/users/ping';
    console.log(`Testing GET ${url}...`);
    try {
        const res = await fetch(url);
        console.log(`Status: ${res.status}`);
        if (res.status === 200) {
            console.log('Success! Got:', await res.text());
        } else {
            console.log('Failed.');
        }
    } catch (e) {
        console.error('Fetch failed:', e.message);
    }
}

testPing();
