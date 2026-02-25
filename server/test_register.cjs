const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const authController = require('./controllers/authController');

const req = {
    body: {
        email: 'test' + Date.now() + '@example.com',
        password: 'Password1!',
        name: 'Test User',
        countryCode: '+1',
        phone: '1234567890',
        location: 'New York, USA',
        headline: 'Tester',
        bio: 'testing',
        experience: []
    }
};

const res = {
    status: function (s) {
        this.statusCode = s;
        return this;
    },
    json: function (data) {
        console.log('Status:', this.statusCode);
        console.log('Response:', data);
    }
};

// Override console.error to capture the error details clearly
const originalError = console.error;
console.error = (...args) => {
    console.log('--- CONSOLE ERROR CAUGHT ---');
    args.forEach(arg => console.log(arg));
    console.log('---------------------------');
};

(async () => {
    console.log("Testing POST /api/auth/register...");
    await authController.register(req, res);
})();
