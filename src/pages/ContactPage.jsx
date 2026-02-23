import React, { useState } from 'react';
import { countryCodes } from '../constants/countryCodes';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import Input from '../components/Input';
import { Mail, MapPin, Phone } from 'lucide-react';
import { sendContactEmail } from '../services/emailService';
import { useToast } from '../context/ToastContext';

const ContactPage = () => {
    const { showToast } = useToast();
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        message: ''
    });
    const [phoneData, setPhoneData] = useState({
        countryCode: '+1',
        phone: ''
    });
    const [isSending, setIsSending] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handlePhoneChange = (e) => {
        setPhoneData({ ...phoneData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.firstName || !formData.email || !formData.message) {
            showToast("Please fill in required fields", "error");
            return;
        }

        setIsSending(true);
        const submitData = {
            ...formData,
            phone: phoneData.phone ? `${phoneData.countryCode} ${phoneData.phone}` : 'Not provided'
        };

        const result = await sendContactEmail(submitData, "Contact Us Form Submission");
        if (result.success) {
            showToast("Message sent successfully! We'll be in touch.", "success");
            setFormData({ firstName: '', lastName: '', email: '', message: '' });
            setPhoneData({ countryCode: '+1', phone: '' });
        } else {
            showToast("Failed to send message. Please try again.", "error");
        }
        setIsSending(false);
    };
    return (
        <div className="min-h-screen bg-[var(--bg-gray)] font-sans pb-20">
            <Navbar />

            <div className="container mx-auto px-4 pt-24 md:pt-32 max-w-5xl">
                <div className="text-center mb-8 md:mb-12">
                    <h1 className="text-3xl md:text-4xl font-bold mb-4">Get in Touch</h1>
                    <p className="text-[var(--text-secondary)] text-base md:text-lg">We'd love to hear from you. Our team is always here to support.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-8 md:gap-12 bg-white rounded-2xl shadow-lg overflow-hidden">
                    <div className="p-8 md:p-10 bg-[var(--primary)] text-white flex flex-col justify-between">
                        <div>
                            <h2 className="text-2xl font-bold mb-6">Contact Information</h2>
                            <p className="mb-8 opacity-90">Fill up the form and our Team will get back to you within 24 hours.</p>

                            <div className="space-y-6">
                                {/* <div className="flex items-center gap-4">
                                    <Phone className="opacity-80 flex-shrink-0" />
                                    <span>+1 (555) 123-4567</span>
                                </div> */}
                                <div className="flex items-center gap-4">
                                    <Mail className="opacity-80 flex-shrink-0" />
                                    <span>contactspotlytt@gmail.com</span>
                                </div>
                                {/* <div className="flex items-center gap-4">
                                    <MapPin className="opacity-80 flex-shrink-0" />
                                    <span>123 Innovation Dr, Tech City</span>
                                </div> */}
                            </div>
                        </div>

                        {/* <div className="flex gap-4 mt-12">
                           
                            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 cursor-pointer transition-colors">X</div>
                            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 cursor-pointer transition-colors">in</div>
                            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 cursor-pointer transition-colors">Ig</div>
                        </div> */}
                    </div>

                    <div className="p-6 md:p-10">
                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                                <Input label="First Name" name="firstName" value={formData.firstName} onChange={handleChange} required placeholder="John" />
                                <Input label="Last Name" name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Doe" />
                            </div>
                            <Input label="Email" type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="john@example.com" className="mt-4 md:mt-6" />
                            <div className="mt-4 md:mt-6">
                                <label className="text-sm font-medium text-[var(--text-secondary)] mb-1 block">Phone</label>
                                <div className="flex gap-2">
                                    <select
                                        name="countryCode"
                                        value={phoneData.countryCode}
                                        onChange={handlePhoneChange}
                                        className="w-1/3 px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--primary-light)] transition-shadow bg-white"
                                    >
                                        {countryCodes.map((country, index) => (
                                            <option key={`${country.code}-${index}`} value={country.code}>
                                                {country.code} ({country.name})
                                            </option>
                                        ))}
                                    </select>
                                    <input
                                        type="tel"
                                        name="phone"
                                        className="w-2/3 px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--primary-light)] transition-shadow"
                                        placeholder="555-000-0000"
                                        value={phoneData.phone}
                                        onChange={handlePhoneChange}
                                    />
                                </div>
                            </div>

                            <div className="mt-4 md:mt-6 flex flex-col gap-1">
                                <label className="text-sm font-medium text-[var(--text-secondary)]">Message</label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    required
                                    rows="4"
                                    className="px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] transition-shadow w-full resize-none"
                                    placeholder="Write your message..."
                                ></textarea>
                            </div>

                            <Button type="submit" disabled={isSending} variant="primary" className="mt-6 md:mt-8 w-full py-3 md:py-3.5 shadow-md disabled:opacity-70 disabled:cursor-not-allowed">
                                {isSending ? 'Sending...' : 'Send Message'}
                            </Button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContactPage;
