import emailjs from '@emailjs/browser';

// Replace with your actual EmailJS credentials
const SERVICE_ID = 'service_alp321d';
const TEMPLATE_ID = 'template_mbpl09b';
const PUBLIC_KEY = '-pl_QddVMHXOgybF9';

export const sendLoginLink = async (email, link) => {
    try {
        const templateParams = {
            to_email: email,
            link: link,
            otp: link.split('otp=')[1] || '', // Extract OTP if present in link or pass separately if needed
            message: `Your login code is: ${link.split('otp=')[1] || ''}. Click here to login: ${link}`
        };

        await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
        return { success: true };
    } catch (error) {
        console.error('Failed to send login email:', error);
        return { success: false, error: error.text || JSON.stringify(error) || 'Unknown error' };
    }
};
