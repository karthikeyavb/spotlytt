import React, { useState, useRef, useEffect } from 'react';
import { sendContactEmail } from '../services/emailService';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import { motion } from 'framer-motion';
import { countryCodes } from '../constants/countryCodes';
import { useToast } from '../context/ToastContext';
import { ChevronDown, Search, Phone } from 'lucide-react';

const RecruiterAccessPage = () => {
    const { showToast } = useToast();
    const [formData, setFormData] = useState({
        name: '',
        company: '',
        jobTitle: '',
        companyPosition: '',
        description: '',
        email: '',
        countryCode: '+1',
        phone: ''
    });

    const [isSending, setIsSending] = useState(false);

    const [showCountryCodeDropdown, setShowCountryCodeDropdown] = useState(false);
    const [countryCodeSearch, setCountryCodeSearch] = useState('');
    const countryCodeRef = useRef(null);

    const filteredCountryCodes = countryCodes.filter(c =>
        c.name.toLowerCase().includes(countryCodeSearch.toLowerCase()) ||
        c.code.includes(countryCodeSearch)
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
        if (e.target.name === 'phone') {
            let onlyNums = e.target.value.replace(/[^0-9]/g, '');
            if (onlyNums.length > 10) onlyNums = onlyNums.slice(0, 10);
            setFormData({ ...formData, phone: onlyNums });
        } else {
            setFormData({ ...formData, [e.target.name]: e.target.value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.phone && formData.phone.length !== 10) {
            showToast('Phone number must be exactly 10 digits', 'error');
            return;
        }
        setIsSending(true);
        const result = await sendContactEmail(formData, "Recruiter Access Request");
        if (result.success) {
            showToast("Thanks for your interest! We'll be in touch soon.", "success");
            setFormData({
                name: '',
                company: '',
                jobTitle: '',
                companyPosition: '',
                description: '',
                email: '',
                countryCode: '+1',
                phone: ''
            });
        } else {
            showToast("Failed to send request. Please try again.", "error");
        }
        setIsSending(false);
    };

    return (
        <div className="font-sans text-[var(--text-main)] bg-gray-50 min-h-screen flex flex-col">
            <Navbar />

            <main className="flex-grow pt-24 pb-12 md:pt-32 md:pb-20">
                <div className="container mx-auto px-4">
                    <div className="flex flex-col lg:flex-row items-center gap-8 md:gap-16 max-w-6xl mx-auto">

                        {/* Left Side: Content */}
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6 }}
                            className="lg:w-1/2 text-center lg:text-left"
                        >
                            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight mb-6 tracking-tight">
                                A skill discovery platform for <span className="text-purple-600">Short Video & Audio</span> applications
                            </h1>
                            <p className="text-base sm:text-lg md:text-xl text-gray-600 mb-8 leading-relaxed px-4 lg:px-0">
                                Join the future of hiring. See the person behind the resume and make faster, more human-centered decisions with real-skill evidence.
                            </p>
                            <div className="block">
                                <ul className="space-y-3 md:space-y-4 text-base md:text-lg text-gray-700 inline-block text-left">
                                    <li className="flex items-center gap-3">
                                        <div className="w-6 h-6 md:w-8 md:h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold shrink-0">✓</div>
                                        Video & Audio first application
                                    </li>
                                    <li className="flex items-center gap-3">
                                        <div className="w-6 h-6 md:w-8 md:h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold shrink-0">✓</div>
                                        Browse People with real skills
                                    </li>
                                    <li className="flex items-center gap-3">
                                        <div className="w-6 h-6 md:w-8 md:h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold shrink-0">✓</div>
                                        Networking access
                                    </li>
                                </ul>
                            </div>
                        </motion.div>

                        {/* Right Side: Form */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="lg:w-1/2 w-full max-w-lg mt-4 lg:mt-0"
                        >
                            <div className="bg-white p-6 md:p-10 rounded-3xl shadow-xl border border-gray-100">
                                <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center md:text-left">Request Recruiter access</h2>
                                <form onSubmit={handleSubmit} className="space-y-4 md:space-y-5">
                                    <div>
                                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                        <input
                                            type="text"
                                            id="name"
                                            name="name"
                                            required
                                            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all"
                                            placeholder="John Doe"
                                            value={formData.name}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                                        <input
                                            type="text"
                                            id="company"
                                            name="company"
                                            required
                                            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all"
                                            placeholder="Acme Inc."
                                            value={formData.company}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="jobTitle" className="block text-sm font-medium text-gray-700 mb-1">Job title</label>
                                        <input
                                            type="text"
                                            id="jobTitle"
                                            name="jobTitle"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all"
                                            placeholder="e.g. Talent Acquisition Manager"
                                            value={formData.jobTitle}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="companyPosition" className="block text-sm font-medium text-gray-700 mb-1">Company position</label>
                                        <input
                                            type="text"
                                            id="companyPosition"
                                            name="companyPosition"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all"
                                            placeholder="e.g. Hiring Manager"
                                            value={formData.companyPosition}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                        <textarea
                                            id="description"
                                            name="description"
                                            rows="3"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all resize-none"
                                            placeholder="Tell us about your hiring needs..."
                                            value={formData.description}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            required
                                            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all"
                                            placeholder="john@company.com"
                                            value={formData.email}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">Contact Number (Optional)</label>
                                        <div className="flex gap-3">
                                            {/* Country Code Dropdown */}
                                            <div className="relative" ref={countryCodeRef} style={{ minWidth: '130px' }}>
                                                <button
                                                    type="button"
                                                    onClick={() => { setShowCountryCodeDropdown(!showCountryCodeDropdown); setCountryCodeSearch(''); }}
                                                    className="w-full h-[52px] flex items-center justify-between px-3 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm"
                                                >
                                                    <span className="font-medium text-gray-700">{formData.countryCode}</span>
                                                    <ChevronDown size={14} className="text-gray-400" />
                                                </button>
                                                {showCountryCodeDropdown && (
                                                    <div className="absolute top-full left-0 mt-1 w-64 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                                                        <div className="p-2 border-b border-gray-100">
                                                            <div className="relative">
                                                                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                                                <input
                                                                    type="text"
                                                                    value={countryCodeSearch}
                                                                    onChange={(e) => setCountryCodeSearch(e.target.value)}
                                                                    placeholder="Search country..."
                                                                    className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                                                    autoFocus
                                                                />
                                                            </div>
                                                        </div>
                                                        <div className="max-h-48 overflow-y-auto w-full text-left">
                                                            {filteredCountryCodes.map((c, i) => (
                                                                <button
                                                                    key={`${c.code}-${i}`}
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setFormData({ ...formData, countryCode: c.code });
                                                                        setShowCountryCodeDropdown(false);
                                                                    }}
                                                                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-purple-50 transition-colors ${formData.countryCode === c.code ? 'bg-purple-50 text-purple-600' : 'text-gray-700'}`}
                                                                >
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
                                                <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                                <input
                                                    type="tel"
                                                    id="phone"
                                                    name="phone"
                                                    maxLength="10"
                                                    minLength="10"
                                                    pattern="[0-9]{10}"
                                                    title="Phone number must be exactly 10 digits"
                                                    className="w-full h-[52px] pl-11 pr-4 rounded-xl border border-gray-300 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all"
                                                    placeholder="Enter phone number"
                                                    value={formData.phone}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={isSending}
                                        className="w-full py-3.5 md:py-4 text-lg font-bold bg-purple-600 hover:bg-purple-700 text-white shadow-lg mt-2 disabled:opacity-70 disabled:cursor-not-allowed"
                                    >
                                        {isSending ? 'Sending...' : 'Send'}
                                    </Button>
                                    <p className="text-xs text-gray-500 text-center mt-4">
                                        By requesting access, you agree to Spotytt's Terms of Service and Privacy Policy.
                                    </p>
                                </form>
                            </div>
                        </motion.div>

                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default RecruiterAccessPage;
