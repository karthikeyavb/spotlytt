import React, { useState, useRef, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import Input from '../components/Input';
import { Mail, Phone, ChevronDown, Search } from 'lucide-react';

import { sendContactEmail } from '../services/emailService';
import { useToast } from '../context/ToastContext';

const countryCodes = [
    { code: '+1', country: 'US', flag: '🇺🇸', name: 'United States' },
    { code: '+1', country: 'CA', flag: '🇨🇦', name: 'Canada' },
    { code: '+44', country: 'GB', flag: '🇬🇧', name: 'United Kingdom' },
    { code: '+91', country: 'IN', flag: '🇮🇳', name: 'India' },
    { code: '+61', country: 'AU', flag: '🇦🇺', name: 'Australia' },
    { code: '+49', country: 'DE', flag: '🇩🇪', name: 'Germany' },
    { code: '+33', country: 'FR', flag: '🇫🇷', name: 'France' },
    { code: '+81', country: 'JP', flag: '🇯🇵', name: 'Japan' },
    { code: '+86', country: 'CN', flag: '🇨🇳', name: 'China' },
    { code: '+82', country: 'KR', flag: '🇰🇷', name: 'South Korea' },
    { code: '+55', country: 'BR', flag: '🇧🇷', name: 'Brazil' },
    { code: '+52', country: 'MX', flag: '🇲🇽', name: 'Mexico' },
    { code: '+39', country: 'IT', flag: '🇮🇹', name: 'Italy' },
    { code: '+34', country: 'ES', flag: '🇪🇸', name: 'Spain' },
    { code: '+31', country: 'NL', flag: '🇳🇱', name: 'Netherlands' },
    { code: '+46', country: 'SE', flag: '🇸🇪', name: 'Sweden' },
    { code: '+47', country: 'NO', flag: '🇳🇴', name: 'Norway' },
    { code: '+45', country: 'DK', flag: '🇩🇰', name: 'Denmark' },
    { code: '+41', country: 'CH', flag: '🇨🇭', name: 'Switzerland' },
    { code: '+43', country: 'AT', flag: '🇦🇹', name: 'Austria' },
    { code: '+48', country: 'PL', flag: '🇵🇱', name: 'Poland' },
    { code: '+351', country: 'PT', flag: '🇵🇹', name: 'Portugal' },
    { code: '+353', country: 'IE', flag: '🇮🇪', name: 'Ireland' },
    { code: '+358', country: 'FI', flag: '🇫🇮', name: 'Finland' },
    { code: '+7', country: 'RU', flag: '🇷🇺', name: 'Russia' },
    { code: '+90', country: 'TR', flag: '🇹🇷', name: 'Turkey' },
    { code: '+966', country: 'SA', flag: '🇸🇦', name: 'Saudi Arabia' },
    { code: '+971', country: 'AE', flag: '🇦🇪', name: 'UAE' },
    { code: '+972', country: 'IL', flag: '🇮🇱', name: 'Israel' },
    { code: '+27', country: 'ZA', flag: '🇿🇦', name: 'South Africa' },
    { code: '+234', country: 'NG', flag: '🇳🇬', name: 'Nigeria' },
    { code: '+254', country: 'KE', flag: '🇰🇪', name: 'Kenya' },
    { code: '+20', country: 'EG', flag: '🇪🇬', name: 'Egypt' },
    { code: '+60', country: 'MY', flag: '🇲🇾', name: 'Malaysia' },
    { code: '+65', country: 'SG', flag: '🇸🇬', name: 'Singapore' },
    { code: '+66', country: 'TH', flag: '🇹🇭', name: 'Thailand' },
    { code: '+62', country: 'ID', flag: '🇮🇩', name: 'Indonesia' },
    { code: '+63', country: 'PH', flag: '🇵🇭', name: 'Philippines' },
    { code: '+84', country: 'VN', flag: '🇻🇳', name: 'Vietnam' },
    { code: '+92', country: 'PK', flag: '🇵🇰', name: 'Pakistan' },
    { code: '+880', country: 'BD', flag: '🇧🇩', name: 'Bangladesh' },
    { code: '+94', country: 'LK', flag: '🇱🇰', name: 'Sri Lanka' },
    { code: '+977', country: 'NP', flag: '🇳🇵', name: 'Nepal' },
    { code: '+64', country: 'NZ', flag: '🇳🇿', name: 'New Zealand' },
    { code: '+54', country: 'AR', flag: '🇦🇷', name: 'Argentina' },
    { code: '+56', country: 'CL', flag: '🇨🇱', name: 'Chile' },
    { code: '+57', country: 'CO', flag: '🇨🇴', name: 'Colombia' },
    { code: '+51', country: 'PE', flag: '🇵🇪', name: 'Peru' },
];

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

    const [showCountryCodeDropdown, setShowCountryCodeDropdown] = useState(false);
    const [countryCodeSearch, setCountryCodeSearch] = useState('');
    const countryCodeRef = useRef(null);

    const filteredCountryCodes = countryCodes.filter(c =>
        c.name.toLowerCase().includes(countryCodeSearch.toLowerCase()) ||
        c.code.includes(countryCodeSearch) ||
        c.country.toLowerCase().includes(countryCodeSearch.toLowerCase())
    );

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (countryCodeRef.current && !countryCodeRef.current.contains(e.target)) {
                setShowCountryCodeDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handlePhoneChange = (e) => {
        if (e.target.name === 'phone') {
            let onlyNums = e.target.value.replace(/[^0-9]/g, '');
            if (onlyNums.length > 10) onlyNums = onlyNums.slice(0, 10);
            setPhoneData({ ...phoneData, phone: onlyNums });
        } else {
            setPhoneData({ ...phoneData, [e.target.name]: e.target.value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.firstName || !formData.email || !formData.message) {
            showToast("Please fill in required fields", "error");
            return;
        }
        if (phoneData.phone && phoneData.phone.length !== 10) {
            showToast('Phone number must be exactly 10 digits', 'error');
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
                    <div className="p-6 sm:p-8 md:p-10 bg-[var(--primary)] text-white flex flex-col justify-between">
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
                                    <span className="opacity-80 flex-shrink-0 text-xl grayscale">📍</span>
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
                                <div className="flex gap-3">
                                    {/* Country Code Dropdown */}
                                    <div className="relative" ref={countryCodeRef} style={{ minWidth: '140px' }}>
                                        <button
                                            type="button"
                                            onClick={() => { setShowCountryCodeDropdown(!showCountryCodeDropdown); setCountryCodeSearch(''); }}
                                            className="w-full flex items-center gap-2 px-3 py-3 rounded-xl border border-gray-200 bg-gray-50/50 hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-[var(--primary-light)] transition-all text-sm"
                                        >
                                            <span className="text-lg">{countryCodes.find(c => c.code === phoneData.countryCode)?.flag || '🌍'}</span>
                                            <span className="font-medium text-gray-700">{phoneData.countryCode}</span>
                                            <ChevronDown size={14} className="ml-auto text-gray-400" />
                                        </button>
                                        {showCountryCodeDropdown && (
                                            <div className="absolute top-full left-0 mt-1 w-72 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                                                <div className="p-2 border-b border-gray-100">
                                                    <div className="relative">
                                                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                                        <input
                                                            type="text"
                                                            value={countryCodeSearch}
                                                            onChange={(e) => setCountryCodeSearch(e.target.value)}
                                                            placeholder="Search country..."
                                                            className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--primary-light)]"
                                                            autoFocus
                                                        />
                                                    </div>
                                                </div>
                                                <div className="max-h-48 overflow-y-auto w-full text-left">
                                                    {filteredCountryCodes.map((c, i) => (
                                                        <button
                                                            key={`${c.country}-${i}`}
                                                            type="button"
                                                            onClick={() => {
                                                                setPhoneData({ ...phoneData, countryCode: c.code });
                                                                setShowCountryCodeDropdown(false);
                                                            }}
                                                            className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-purple-50 transition-colors ${phoneData.countryCode === c.code ? 'bg-purple-50 text-[var(--primary)]' : 'text-gray-700'}`}
                                                        >
                                                            <span className="text-lg">{c.flag}</span>
                                                            <span className="flex-grow text-left">{c.name}</span>
                                                            <span className="text-gray-400 font-mono text-xs">{c.code}</span>
                                                        </button>
                                                    ))}
                                                    {filteredCountryCodes.length === 0 && (
                                                        <div className="px-3 py-4 text-center text-sm text-gray-400">No results found</div>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    {/* Phone Number Input */}
                                    <div className="relative flex-grow">
                                        <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="tel"
                                            name="phone"
                                            maxLength="10"
                                            minLength="10"
                                            pattern="[0-9]{10}"
                                            title="Phone number must be exactly 10 digits"
                                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-[var(--primary-light)] transition-shadow"
                                            placeholder="Enter phone number"
                                            value={phoneData.phone}
                                            onChange={handlePhoneChange}
                                        />
                                    </div>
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
