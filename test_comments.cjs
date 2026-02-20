const http = require('http');

const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/posts/41b5e2fa-014a-4586-a3d4-320d61c64002/comments',
    method: 'GET',
};

const req = http.request(options, (res) => {
    console.log(`STATUS: ${res.statusCode}`);
    let data = '';
    res.on('data', (chunk) => {
        data += chunk;
    });
    res.on('end', () => {
        console.log('BODY: ' + data);
    });
});

req.on('error', (e) => {
    console.error(`problem with request: ${e.message}`);
});

req.end();
