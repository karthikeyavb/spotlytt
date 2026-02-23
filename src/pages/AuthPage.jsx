import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { sendLoginLink } from '../services/emailService';
import { api } from '../services/api';
import Input from '../components/Input';
import Button from '../components/Button';
import Navbar from '../components/Navbar';
import { Mail, ArrowRight, Lock, Key } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';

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
        experience: [] // Array of { role, company, date, desc }
    });

    const [isSending, setIsSending] = useState(false);
    const [otp, setOtp] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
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
        setStep(step + 1);
    };

    const handleBack = () => {
        setStep(step - 1);
    };

    const handleAuthSubmit = async (e) => {
        e.preventDefault();
        setIsSending(true);

        const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
        const token = Math.random().toString(36).substring(2) + Date.now().toString(36);
        const verificationLink = `${window.location.origin}/verify?token=${token}`;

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

                // 1. Register User
                const registerResult = await api.auth.register({
                    ...formData,
                    verification_token: token
                });

                if (registerResult.user) {
                    // 2. Store minimal state for UI (OTP step)
                    const pendingAuthData = {
                        email: formData.email,
                        otp: generatedOtp,
                        token: token,
                        isLogin: false,
                        formData: { ...formData } // Store full data for auto-login fallback
                    };
                    localStorage.setItem('pending_auth', JSON.stringify(pendingAuthData));

                    // 3. Send Email
                    const emailResult = await sendLoginLink(formData.email, `${verificationLink}&otp=${generatedOtp}`);
                    if (!emailResult.success) {
                        showToast("Failed to send email: " + emailResult.error, "error");
                    } else {
                        showToast("Verification code sent to your email!", "success");
                    }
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

            if (pendingAuth && pendingAuth.email === formData.email && otp === pendingAuth.otp) {
                const verifyResult = await api.auth.verify(pendingAuth.token);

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
                        <h2 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[var(--primary)] via-purple-500 to-pink-500 tracking-tight drop-shadow-sm">
                            Welcome to Spotlytt
                        </h2>
                        {/* <p className="text-gray-500 mt-2 text-sm font-medium">Join the community of real skills</p> */}
                    </div>
                    <AnimatePresence mode="wait">
                        {/* TABS */}
                        {step <= 3 && (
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

                        {/* STEP 1: LOGIN or SIGNUP BASIC */}
                        {step === 1 && (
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

                                    {!isLogin && formData.password && (
                                        <div className="p-4 md:p-5 bg-gray-50 rounded-xl border border-gray-100 text-sm mt-2">
                                            <p className="font-bold text-gray-900 mb-3 text-xs uppercase tracking-wider">Password Strength</p>
                                            <div className="space-y-2.5">
                                                {[
                                                    { label: 'At least 8 characters', valid: validation.length },
                                                    { label: 'At least one uppercase letter (A-Z)', valid: validation.uppercase },
                                                    { label: 'At least one special character (!@#...)', valid: validation.special },
                                                    { label: 'At least one number (0-9)', valid: validation.number }
                                                ].map((req, i) => (
                                                    <div key={i} className={`flex items-center gap-3 ${req.valid ? 'text-green-600' : 'text-gray-400'}`}>
                                                        <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${req.valid ? 'bg-green-100' : 'bg-gray-200'}`}>
                                                            {req.valid && <Check size={10} strokeWidth={4} />}
                                                        </div>
                                                        <span className={`transition-colors ${req.valid ? 'font-medium' : ''}`}>{req.label}</span>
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
                        )}

                        {/* STEP 2: PROFILE DETAILS (Sign Up Only) */}
                        {step === 2 && !isLogin && (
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
                                            <Input
                                                label="Location"
                                                name="location"
                                                placeholder="City, Country"
                                                value={formData.location}
                                                onChange={handleChange}
                                                required
                                            />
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
                        )}

                        {/* STEP 3: PROFESSIONAL INFO (Sign Up Only) */}
                        {step === 3 && !isLogin && (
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
                        )}

                        {/* STEP 4: OTP */}
                        {step === 4 && (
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
                        )}

                    </AnimatePresence>
                </motion.div>
            </div>
        </div>
    );
};


export default AuthPage;
