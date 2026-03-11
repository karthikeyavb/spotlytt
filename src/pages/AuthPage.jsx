import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import Input from '../components/Input';
import Button from '../components/Button';
import Navbar from '../components/Navbar';
import { Mail, ArrowRight, Lock, Key, Phone, ChevronDown, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { countryCodes } from '../constants/countryCodes';
import { locations } from '../constants/locations';


const AuthPage = () => {
    const { login } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [step, setStep] = useState(1); // 1: Account, 2: Details, 3: Professional, 4: OTP

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        location: '',
        headline: '',
        bio: '',
        countryCode: '+1',
        phone: '',
        experience: [] // Array of { role, company, date, desc }
    });

    const [showCountryCodeDropdown, setShowCountryCodeDropdown] = useState(false);
    const [countryCodeSearch, setCountryCodeSearch] = useState('');
    const countryCodeRef = useRef(null);

    const [locationSearch, setLocationSearch] = useState('');
    const [showLocationDropdown, setShowLocationDropdown] = useState(false);
    const locationRef = useRef(null);

    const filteredCountryCodes = countryCodes.filter(c =>
        c.name.toLowerCase().includes(countryCodeSearch.toLowerCase()) ||
        c.code.includes(countryCodeSearch)
    );

    const filteredLocations = locations.filter(l =>
        l.toLowerCase().includes(locationSearch.toLowerCase())
    );

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (countryCodeRef.current && !countryCodeRef.current.contains(e.target)) {
                setShowCountryCodeDropdown(false);
            }
            if (locationRef.current && !locationRef.current.contains(e.target)) {
                setShowLocationDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const [isSending, setIsSending] = useState(false);
    const [otp, setOtp] = useState('');

    // Forgot Password Flow
    const [isForgotPassword, setIsForgotPassword] = useState(false);
    const [forgotEmail, setForgotEmail] = useState('');
    const [resetOtp, setResetOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [resetStep, setResetStep] = useState(1); // 1: Email, 2: OTP, 3: New Password

    const handleForgotPassword = async (e) => {
        e.preventDefault();
        setIsSending(true);
        try {
            const result = await api.auth.forgotPassword(forgotEmail);
            if (result.error) {
                showToast(result.error, "error");
            } else if (result.message) {
                showToast(result.message, "success");
                setResetStep(2);
            } else {
                showToast("Failed to send OTP", "error");
            }
        } catch (error) {
            showToast("Error requesting password reset", "error");
        } finally {
            setIsSending(false);
        }
    };

    const handleVerifyResetOtp = async (e) => {
        e.preventDefault();
        setIsSending(true);
        try {
            const result = await api.auth.verifyResetOtp(forgotEmail, resetOtp);
            if (result.message && !result.error) {
                showToast(result.message, "success");
                setResetStep(3);
            } else {
                showToast(result.message || result.error || "Invalid OTP", "error");
            }
        } catch (error) {
            showToast("Error verifying OTP", "error");
        } finally {
            setIsSending(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setIsSending(true);
        try {
            const result = await api.auth.resetPassword(forgotEmail, resetOtp, newPassword);
            if (result.message && !result.error) {
                showToast(result.message, "success");
                setIsForgotPassword(false);
                setResetStep(1);
                setIsLogin(true);
            } else {
                showToast(result.message || result.error || "Failed to reset password", "error");
            }
        } catch (error) {
            showToast("Error resetting password", "error");
        } finally {
            setIsSending(false);
        }
    };

    const handleChange = (e) => {
        if (e.target.name === 'phone') {
            let onlyNums = e.target.value.replace(/[^0-9]/g, '');
            if (onlyNums.length > 10) onlyNums = onlyNums.slice(0, 10);
            setFormData({ ...formData, phone: onlyNums });
        } else {
            setFormData({ ...formData, [e.target.name]: e.target.value });
        }
    };

    // Password validation state
    const [validation, setValidation] = useState({
        length: false,
        uppercase: false,
        special: false,
        number: false
    });

    React.useEffect(() => {
        if (!isLogin) {
            setValidation({
                length: formData.password.length >= 8,
                uppercase: /[A-Z]/.test(formData.password),
                special: /[!@#$%^&*(),.?":{}|<>]/.test(formData.password),
                number: /[0-9]/.test(formData.password)
            });
        }
    }, [formData.password, isLogin]);

    const isPasswordValid = Object.values(validation).every(Boolean);

    const handleNext = (e) => {
        e.preventDefault();
        if (step === 2 && formData.phone && formData.phone.length !== 10) {
            showToast('Phone number must be exactly 10 digits', 'error');
            return;
        }
        setStep(step + 1);
    };

    const handleBack = () => {
        setStep(step - 1);
    };

    const handleAuthSubmit = async (e) => {
        e.preventDefault();
        setIsSending(true);

        try {
            if (isLogin) {
                // LOGIN FLOW
                const result = await login({ email: formData.email, password: formData.password });
                if (result.success) {
                    navigate('/');
                } else {
                    if (result.error.includes("verify")) {
                        showToast("Please verify your email first.", "error");
                    } else {
                        showToast(result.error, "error");
                    }
                }
                setIsSending(false);
            } else {
                // SIGN UP FLOW

                // 1. Register User (OTP will be sent by backend)
                const registerResult = await api.auth.register(formData);

                if (registerResult.user) {
                    // 2. Store minimal state for UI (OTP step)
                    const pendingAuthData = {
                        email: formData.email,
                        isLogin: false,
                        formData: { ...formData } // Store full data for auto-login fallback
                    };
                    localStorage.setItem('pending_auth', JSON.stringify(pendingAuthData));

                    showToast("Verification code sent to your email!", "success");
                    setStep(4); // Move to OTP step
                } else {
                    showToast("Registration failed: " + (registerResult.message || "Unknown error"), "error");
                }
                setIsSending(false);
            }
        } catch (error) {
            console.error("Auth failed", error);
            showToast("Authentication failed.", "error");
            setIsSending(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setIsSending(true);

        try {
            const pendingAuth = JSON.parse(localStorage.getItem('pending_auth'));

            if (pendingAuth && pendingAuth.email === formData.email) {
                // Now we just verify the OTP directly with the backend
                const verifyResult = await api.auth.verify(otp);

                if (verifyResult.user) {
                    showToast("Email verified! Logging in...", "success");
                    const loginResult = await login({ email: formData.email, password: formData.password });
                    if (loginResult.success) {
                        navigate('/');
                    } else {
                        showToast("Verified, but login failed: " + loginResult.error, "error");
                    }
                } else {
                    showToast("Verification failed: " + (verifyResult.message || "Invalid token"), "error");
                }
            } else {
                showToast("Invalid OTP.", "error");
            }
        } catch (error) {
            console.error(error);
            showToast("Error during verification.", "error");
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="min-h-screen bg-[var(--bg-gray)] flex flex-col font-sans mb-20 md:mb-0">
            <Navbar />

            <div className="flex-grow flex items-center justify-center pt-24 md:pt-20 px-4 pb-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-6 md:p-8 rounded-2xl shadow-xl w-full max-w-lg"
                >
                    <div className="text-center mb-8">
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[var(--primary)] via-purple-500 to-pink-500 tracking-tight drop-shadow-sm px-2">
                            Welcome to Spotlytt
                        </h2>
                        {/* <p className="text-gray-500 mt-2 text-sm font-medium">Join the community of real skills</p> */}
                    </div>

                    {/* TABS (Outside AnimatePresence to avoid warnings, hidden when not relevant) */}
                    {!isForgotPassword && step <= 3 && (
                        <div className="flex mb-6 md:mb-8 bg-gray-100 p-1 rounded-xl">
                            <button
                                className={`flex-1 py-2 md:py-3 font-bold text-center rounded-lg transition-all duration-300 text-sm md:text-base ${isLogin ? 'bg-white text-[var(--primary)] shadow-md' : 'text-gray-500 hover:text-gray-700'}`}
                                onClick={() => { setIsLogin(true); setStep(1); }}
                            >
                                Login
                            </button>
                            <button
                                className={`flex-1 py-2 md:py-3 font-bold text-center rounded-lg transition-all duration-300 text-sm md:text-base ${!isLogin ? 'bg-white text-[var(--primary)] shadow-md' : 'text-gray-500 hover:text-gray-700'}`}
                                onClick={() => { setIsLogin(false); setStep(1); }}
                            >
                                Sign Up
                            </button>
                        </div>
                    )}

                    <AnimatePresence mode="wait">
                        {/* FORGOT PASSWORD FLOW */}
                        {isForgotPassword ? (
                            <motion.div key="forgot" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                <div className="text-center mb-6">
                                    <h3 className="text-2xl font-bold text-gray-900">
                                        {resetStep === 1 ? 'Forgot Password' : 'Reset Password'}
                                    </h3>
                                    <p className="text-gray-500 mt-2">
                                        {resetStep === 1
                                            ? "Enter your email to receive a reset code"
                                            : `Enter the code sent to ${forgotEmail}`}
                                    </p>
                                </div>

                                {resetStep === 1 ? (
                                    <form onSubmit={handleForgotPassword} className="space-y-4">
                                        <Input
                                            label="Email Address"
                                            type="email"
                                            placeholder="name@example.com"
                                            value={forgotEmail}
                                            onChange={(e) => setForgotEmail(e.target.value)}
                                            required
                                            icon={<Mail size={18} className="text-gray-400" />}
                                        />
                                        <Button variant="primary" type="submit" className="w-full py-3 font-bold" disabled={isSending}>
                                            {isSending ? 'Sending code...' : 'Send Reset Code'} <ArrowRight size={18} />
                                        </Button>
                                        <button
                                            type="button"
                                            onClick={() => setIsForgotPassword(false)}
                                            className="w-full text-sm text-gray-500 hover:text-gray-700 font-medium py-2"
                                        >
                                            Back to Login
                                        </button>
                                    </form>
                                ) : resetStep === 2 ? (
                                    <form onSubmit={handleVerifyResetOtp} className="space-y-4">
                                        <Input
                                            label="Verification Code"
                                            placeholder="123456"
                                            value={resetOtp}
                                            onChange={(e) => setResetOtp(e.target.value)}
                                            required
                                            className="text-center tracking-widest text-2xl font-mono"
                                        />
                                        <Button variant="primary" type="submit" className="w-full py-3 font-bold" disabled={isSending}>
                                            {isSending ? 'Verifying...' : 'Verify Code'}
                                        </Button>
                                        <button
                                            type="button"
                                            onClick={() => setResetStep(1)}
                                            className="w-full text-sm text-gray-500 hover:text-gray-700 font-medium py-2"
                                        >
                                            Use different email
                                        </button>
                                    </form>
                                ) : (
                                    <form onSubmit={handleResetPassword} className="space-y-4">
                                        <Input
                                            label="New Password"
                                            type="password"
                                            placeholder="••••••••"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            required
                                            icon={<Lock size={18} className="text-gray-400" />}
                                        />
                                        <Button variant="primary" type="submit" className="w-full py-3 font-bold" disabled={isSending}>
                                            {isSending ? 'Resetting...' : 'Reset Password'}
                                        </Button>
                                        <button
                                            type="button"
                                            onClick={() => setResetStep(1)}
                                            className="w-full text-sm text-gray-500 hover:text-gray-700 font-medium py-2"
                                        >
                                            Use different email
                                        </button>
                                    </form>
                                )}
                            </motion.div>
                        ) : step === 1 ? (
                            <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                                <form onSubmit={isLogin ? handleAuthSubmit : handleNext} className="space-y-4">
                                    {!isLogin && (
                                        <Input
                                            label="Full Name"
                                            name="name"
                                            placeholder="John Doe"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                        />
                                    )}

                                    <Input
                                        label="Email"
                                        name="email"
                                        type="email"
                                        placeholder="name@example.com"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                    />

                                    <Input
                                        label="Password"
                                        name="password"
                                        type="password"
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        icon={<Lock size={18} className="text-gray-400" />}
                                    />
                                    {isLogin && (
                                        <div className="flex justify-end mt-[-8px]">
                                            <button
                                                type="button"
                                                onClick={() => { setIsForgotPassword(true); setForgotEmail(formData.email); }}
                                                className="text-sm font-medium text-[var(--primary)] hover:underline"
                                            >
                                                Forgot Password?
                                            </button>
                                        </div>
                                    )}

                                    {!isLogin && formData.password && (
                                        <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-sm mt-4">
                                            <p className="font-bold text-gray-900 mb-3 text-xs uppercase tracking-wider">Password Strength</p>
                                            <div className="flex flex-col gap-y-2.5">
                                                {[
                                                    { label: '8+ characters', valid: validation.length },
                                                    { label: 'Uppercase (A-Z)', valid: validation.uppercase },
                                                    { label: 'Special (!@#...)', valid: validation.special },
                                                    { label: 'Number (0-9)', valid: validation.number }
                                                ].map((req, i) => (
                                                    <div key={i} className={`flex items-center gap-2 ${req.valid ? 'text-green-600' : 'text-gray-400'}`}>
                                                        <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${req.valid ? 'bg-green-100' : 'bg-gray-200'}`}>
                                                            {req.valid && <Check size={8} strokeWidth={4} />}
                                                        </div>
                                                        <span className={`text-[11px] truncate ${req.valid ? 'font-medium' : ''}`}>{req.label}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {isLogin ? (
                                        <Button variant="primary" type="submit" className="w-full mt-6 py-3 font-bold" disabled={isSending}>
                                            {isSending ? 'Logging in...' : 'Continue'} <ArrowRight size={18} />
                                        </Button>
                                    ) : (
                                        <Button variant="primary" type="submit" className="w-full mt-6 py-3 font-bold" disabled={!isPasswordValid && formData.password.length > 0}>
                                            Next: Profile Details <ArrowRight size={18} />
                                        </Button>
                                    )}
                                </form>
                            </motion.div>
                        ) : step === 2 && !isLogin ? (
                            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                <h3 className="text-xl font-bold mb-4">About You</h3>
                                <form onSubmit={handleNext} className="space-y-4">
                                    <Input
                                        label="Headline"
                                        name="headline"
                                        placeholder="e.g. Senior Software Engineer"
                                        value={formData.headline}
                                        onChange={handleChange}
                                        required
                                    />
                                    <div className="flex gap-4">
                                        <div className="flex-grow w-full">
                                            <label className="text-sm font-bold text-gray-700 mb-2 block">Location</label>
                                            <div className="relative" ref={locationRef}>
                                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg z-10 grayscale opacity-80">📍</span>
                                                <input
                                                    type="text"
                                                    value={locationSearch}
                                                    onChange={(e) => {
                                                        setLocationSearch(e.target.value);
                                                        setShowLocationDropdown(true);
                                                        setFormData({ ...formData, location: e.target.value });
                                                    }}
                                                    onFocus={() => setShowLocationDropdown(true)}
                                                    className="w-full h-[52px] pl-11 pr-4 rounded-xl border border-gray-200 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all"
                                                    placeholder="Search city, country..."
                                                    required
                                                />
                                                {showLocationDropdown && locationSearch.length > 0 && (
                                                    <div className="absolute top-full left-0 mt-1 w-full bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                                                        <div className="max-h-48 overflow-y-auto">
                                                            {filteredLocations.map((loc, i) => (
                                                                <button
                                                                    key={i}
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setFormData({ ...formData, location: loc });
                                                                        setLocationSearch(loc);
                                                                        setShowLocationDropdown(false);
                                                                    }}
                                                                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-purple-50 transition-colors text-left"
                                                                >
                                                                    <span className="text-sm shrink-0 grayscale opacity-80">📍</span>
                                                                    <span>{loc}</span>
                                                                </button>
                                                            ))}
                                                            {filteredLocations.length === 0 && (
                                                                <div className="px-4 py-4 text-center text-sm text-gray-400">No locations found</div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-sm font-bold text-gray-700 mb-2 block">Phone Number</label>
                                        <div className="flex gap-3">
                                            {/* Country Code Dropdown */}
                                            <div className="relative" ref={countryCodeRef} style={{ minWidth: '130px' }}>
                                                <button
                                                    type="button"
                                                    onClick={() => { setShowCountryCodeDropdown(!showCountryCodeDropdown); setCountryCodeSearch(''); }}
                                                    className="w-full h-[52px] flex items-center justify-between px-3 rounded-xl border border-gray-200 bg-gray-50/50 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all text-sm"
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
                                                                    className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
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
                                                                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-purple-50 transition-colors ${formData.countryCode === c.code ? 'bg-purple-50 text-[var(--primary)]' : 'text-gray-700'}`}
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
                                                    name="phone"
                                                    maxLength="10"
                                                    minLength="10"
                                                    pattern="[0-9]{10}"
                                                    title="Phone number must be exactly 10 digits"
                                                    className="w-full h-[52px] pl-11 pr-4 rounded-xl border border-gray-200 bg-gray-50/50 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all"
                                                    placeholder="Enter phone number"
                                                    value={formData.phone}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Bio</label>
                                        <textarea
                                            name="bio"
                                            value={formData.bio}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all min-h-[100px]"
                                            placeholder="Tell us a bit about yourself..."
                                        />
                                    </div>

                                    <div className="flex gap-4 mt-6">
                                        <Button type="button" variant="outline" onClick={handleBack} className="flex-1">Back</Button>
                                        <Button type="submit" variant="primary" className="flex-1">Next: Professional <ArrowRight size={18} /></Button>
                                    </div>
                                </form>
                            </motion.div>
                        ) : step === 3 && !isLogin ? (
                            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                <h3 className="text-xl font-bold mb-4">Almost Done!</h3>
                                <form onSubmit={handleAuthSubmit} className="space-y-4">

                                    <div className="bg-blue-50 p-4 rounded-xl text-sm text-blue-700 mb-4">
                                        <p className="font-bold">Career Summary</p>
                                        <p>You can add detailed experience later in your profile.</p>
                                    </div>

                                    <div className="flex gap-4 mt-6">
                                        <Button type="button" variant="outline" onClick={handleBack} className="flex-1" disabled={isSending}>Back</Button>
                                        <Button type="submit" variant="primary" className="flex-1" disabled={isSending}>
                                            {isSending ? 'Creating Account...' : 'Create Account'} <ArrowRight size={18} />
                                        </Button>
                                    </div>
                                </form>
                            </motion.div>
                        ) : step === 4 ? (
                            <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="text-center">
                                <div className="w-16 h-16 bg-blue-100 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Key size={32} />
                                </div>
                                <h3 className="text-2xl font-bold mb-2 text-gray-900">Verify Email</h3>
                                <p className="text-[var(--text-secondary)] mb-8">
                                    Code sent to <span className="font-bold">{formData.email}</span>
                                </p>

                                <form onSubmit={handleVerifyOtp} className="space-y-6">
                                    <Input
                                        label="Verification Code"
                                        name="otp"
                                        placeholder="123456"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        required
                                        className="text-center tracking-widest text-2xl font-mono"
                                    />

                                    <Button variant="primary" type="submit" className="w-full py-3 font-bold" disabled={isSending}>
                                        {isSending ? 'Verifying...' : 'Verify & Login'}
                                    </Button>
                                </form>
                            </motion.div>
                        ) : null}

                    </AnimatePresence>
                </motion.div>
            </div>
        </div>
    );
};


export default AuthPage;
