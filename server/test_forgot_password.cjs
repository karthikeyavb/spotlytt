const fetch = require('node-fetch');

const API_URL = 'http://localhost:5000/api';
const TEST_EMAIL = 'karthikeyavb@gmail.com'; // Use a test email that exists in your DB or register one first

async function testForgotPassword() {
    console.log('--- Testing Forgot Password ---');
    try {
        // 1. Request OTP
        console.log(`Requesting OTP for ${TEST_EMAIL}...`);
        const forgotRes = await fetch(`${API_URL}/auth/forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: TEST_EMAIL })
        });
        const forgotData = await forgotRes.json();
        console.log('Forgot Password response:', forgotData);

        if (forgotRes.status !== 200) {
            console.error('Failed to request OTP');
            return;
        }

        console.log('\nNOTE: You need to check the database or email for the OTP to continue reset test.');
        console.log('Since I cannot check your email, please manually verify if OTP arrived.');

    } catch (error) {
        console.error('Test failed:', error);
    }
}

testForgotPassword();
