import emailjs from '@emailjs/browser';
import { api } from './api';

// Replace with your actual EmailJS credentials
const SERVICE_ID = 'service_alp321d';
const TEMPLATE_ID = 'template_mbpl09b';
const PUBLIC_KEY = '-pl_QddVMHXOgybF9';

export const sendLoginLink = async (email, link) => {
    try {
        const otp = link.includes('otp=') ? link.split('otp=')[1] : '';
        const payload = {
            email,
            link,
            otp
        };
        const result = await api.auth.sendOtp(payload);
        if (result.error) {
            return { success: false, error: result.error };
        }
        return { success: true };
    } catch (error) {
        console.error('Failed to send login email:', error);
        return { success: false, error: error.message || 'Unknown error' };
    }
};

export const sendContactEmail = async (details, subject = "New Contact Request") => {
    try {
        const payload = {
            ...details,
            subject
        };

        const result = await api.contact.send(payload);
        // The backend should return e.g. { message: "Email sent successfully" } 
        // We'll map this to { success: true }
        if (result.error) {
            return { success: false, error: result.error };
        }
        return { success: true };
    } catch (error) {
        console.error('Failed to send contact email:', error);
        return { success: false, error: error.message || 'Unknown error' };
    }
};
