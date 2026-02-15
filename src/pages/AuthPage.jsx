import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { sendLoginLink } from '../services/emailService';
import Input from '../components/Input';
import Button from '../components/Button';
import Navbar from '../components/Navbar';
import { Mail, CheckCircle, ArrowRight } from 'lucide-react';

const AuthPage = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [step, setStep] = useState(1); // 1: Input, 2: Success
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        location: '',
        age: '',
    });
    const [isSending, setIsSending] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSendLink = async (e) => {
        e.preventDefault();
        setIsSending(true);

        // Generate random token
        const token = Math.random().toString(36).substring(2) + Date.now().toString(36);

        // Save to local storage for verification
        localStorage.setItem('pending_auth', JSON.stringify({
            email: formData.email,
            token: token,
            timestamp: new Date().getTime()
        }));

        // Construct verification link
        const link = `${window.location.origin}/verify?token=${token}`;

        // Send email
        const response = await sendLoginLink(formData.email, link);
        setIsSending(false);

        if (response.success) {
            setStep(2);
        } else {
            alert(`Failed to send login link: ${response.error}`);
        }
    };

    return (
        <div className="min-h-screen bg-[var(--bg-gray)] flex flex-col font-sans mb-20 md:mb-0">
            <Navbar />

            <div className="flex-grow flex items-center justify-center pt-24 md:pt-20 px-4 pb-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white p-6 md:p-8 rounded-2xl shadow-xl w-full max-w-sm md:max-w-md"
                >
                    <AnimatePresence mode="wait">
                        {step === 1 ? (
                            <motion.div
                                key="step1"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                            >
                                {/* Tabs */}
                                <div className="flex mb-6 md:mb-8 bg-gray-100 p-1 rounded-xl">
                                    <button
                                        className={`flex-1 py-2 md:py-3 font-bold text-center rounded-lg transition-all duration-300 text-sm md:text-base ${isLogin ? 'bg-white text-[var(--primary)] shadow-md' : 'text-gray-500 hover:text-gray-700'}`}
                                        onClick={() => setIsLogin(true)}
                                    >
                                        Login
                                    </button>
                                    <button
                                        className={`flex-1 py-2 md:py-3 font-bold text-center rounded-lg transition-all duration-300 text-sm md:text-base ${!isLogin ? 'bg-white text-[var(--primary)] shadow-md' : 'text-gray-500 hover:text-gray-700'}`}
                                        onClick={() => setIsLogin(false)}
                                    >
                                        Sign Up
                                    </button>
                                </div>

                                <form onSubmit={handleSendLink} className="space-y-4">
                                    {!isLogin && (
                                        <Input
                                            label="Full Name"
                                            name="name"
                                            placeholder="Enter your name"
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

                                    {!isLogin && (
                                        <div className="flex gap-4">
                                            <div className="flex-grow">
                                                <Input
                                                    label="Location"
                                                    name="location"
                                                    placeholder="City, Country"
                                                    value={formData.location}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                            <div className="w-1/3">
                                                <Input
                                                    label="Age"
                                                    name="age"
                                                    type="number"
                                                    placeholder="Age"
                                                    value={formData.age}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    <Button variant="primary" type="submit" className="w-full mt-6 py-3 md:py-3.5 flex items-center justify-center gap-2 text-base md:text-lg font-bold shadow-md hover:shadow-lg disabled:opacity-70" disabled={isSending}>
                                        {isSending ? 'Sending Link...' : (
                                            <>
                                                {isLogin ? 'Send Login Link' : 'Create Account'} <ArrowRight size={18} />
                                            </>
                                        )}
                                    </Button>
                                </form>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="step2"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="text-center py-4"
                            >
                                <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Mail size={32} />
                                </div>
                                <h3 className="text-2xl font-bold mb-4 text-gray-900">Check your email</h3>
                                <p className="text-[var(--text-secondary)] mb-8 text-base md:text-lg leading-relaxed">
                                    We sent a magic link to <span className="font-bold text-[var(--text-main)] block mt-1">{formData.email}</span>
                                    <br />Click the link to log in.
                                </p>

                                <div className="bg-gray-50 p-4 rounded-xl text-sm text-gray-500 mb-8 border border-gray-100">
                                    Can't find it? Check your spam folder.
                                </div>

                                <button
                                    onClick={() => setStep(1)}
                                    className="text-[var(--primary)] font-bold hover:underline mb-4 block w-full"
                                >
                                    Try with a different email
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>
        </div>
    );
};

export default AuthPage;
