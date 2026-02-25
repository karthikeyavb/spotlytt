const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const authController = require('./controllers/authController');

const req = {
    body: {
        email: 'test1771997064409@example.com' // Should exist since I just made it!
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

const originalError = console.error;
console.error = (...args) => {
    console.log('--- CONSOLE ERROR CAUGHT ---');
    args.forEach(arg => console.log(arg));
    console.log('---------------------------');
};

(async () => {
    console.log("Testing POST /api/auth/forgot-password...");
    await authController.forgotPassword(req, res);
})();
