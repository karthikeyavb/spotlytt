import emailjs from '@emailjs/browser';

// Replace with your actual EmailJS credentials
const SERVICE_ID = 'service_132raqo';
const TEMPLATE_ID = 'template_h6mfp3m';
const PUBLIC_KEY = '3ZgwaSgyktvUhS6R3';

export const sendLoginLink = async (email, link) => {
    try {
        const templateParams = {
            to_email: email,
            link: link,
            // Include message for fallback or context
            message: `Click here to login: ${link}`
        };

        await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
        return { success: true };
    } catch (error) {
        console.error('Failed to send login email:', error);
        return { success: false, error: error.text || JSON.stringify(error) || 'Unknown error' };
    }
};
