import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, ArrowRight, FileText, Users, Hourglass, Video, TrendingUp, Send, Search, UserPlus, Sparkles, CheckCircle, User, Briefcase, Eye } from 'lucide-react';

import Button from '../components/Button';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
    const navigate = useNavigate();
    const { user, loading } = useAuth();

    React.useEffect(() => {
        if (!loading && user) {
            navigate('/feed');
        }
    }, [user, loading, navigate]);

    return (
        <div className="font-sans text-[var(--text-main)] overflow-x-hidden">
            <Navbar />

            {/* HERO SECTION */}
            <section className="relative pt-28 pb-20 md:pt-32 md:pb-32 overflow-hidden min-h-[85vh] md:min-h-[90vh] flex items-center justify-center bg-white">
                {/* Content */}
                <div className="container mx-auto px-4 text-center relative z-10">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        className="mb-8"
                    >
                        <h1 className="font-extrabold tracking-tighter leading-tight md:leading-none mb-6">
                            <span className="block text-3xl sm:text-5xl md:text-7xl lg:text-8xl text-transparent bg-clip-text bg-gradient-to-r from-[var(--primary)] via-purple-500 to-pink-500 drop-shadow-2xl filter hover:brightness-110 transition-all cursor-default select-none py-2 md:py-4 px-2">
                                Skill Discovery <br className="hidden md:block" /> Platform for Modern Professionals
                            </span>
                        </h1>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="space-y-4"
                        >
                            {/* <span className="block text-3xl md:text-4xl font-bold text-gray-800 tracking-wide">
                                SHOW YOUR SKILLS
                            </span>
                            <span className="block text-xl md:text-3xl font-light text-gray-500 italic">
                                Beyond Resumes
                            </span> */}
                        </motion.div>
                    </motion.div>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6 }}
                        className="text-lg md:text-2xl text-black mb-10 md:mb-12 max-w-2xl mx-auto leading-relaxed px-4"
                    >
                        Show how you think, learn and apply your skills through short videos and audio. Build your visibility beyond resumes and job applications
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8 }}
                        className="flex flex-col sm:flex-row gap-4 md:gap-6 justify-center items-center px-4"
                    >
                        <Button onClick={() => navigate('/auth')} variant="primary" className="w-full sm:w-auto px-8 py-4 md:px-10 md:py-5 text-lg md:text-xl shadow-xl hover:shadow-2xl hover:scale-105 transition-all text-white bg-gradient-to-r from-[var(--primary)] to-purple-600 border-none flex items-center justify-center gap-3 rounded-xl">
                            Get Started <ArrowRight className="w-5 h-5 md:w-6 md:h-6" />
                        </Button>
                        {/* <Button variant="outline" className="px-10 py-5 text-xl border-2 !hover:bg-white !hover:text-[var(--primary)] !hover:border-[var(--primary)] transition-colors">
                            Explore Skills
                        </Button> */}
                    </motion.div>
                </div>
            </section>

            {/* THE PROBLEM SECTION */}
            <section id="why-spotlight" className="py-16 md:py-24 bg-white">
                <div className="container mx-auto px-4 max-w-6xl">
                    <div className="text-center mb-12 md:mb-16">
                        <span className="inline-block px-4 py-2 rounded-full bg-purple-100 text-purple-700 font-semibold text-sm mb-6">
                            The Problem
                        </span>
                        <h2 className="text-3xl md:text-5xl font-bold text-gray-900 tracking-tight">
                            The hiring process is broken
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Item 1 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="flex flex-col items-center text-center bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
                        >
                            <div className="flex-shrink-0 w-16 h-16 rounded-2xl bg-purple-50 flex items-center justify-center mb-6">
                                <FileText className="w-8 h-8 text-purple-600" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                                    Resumes don't show real skills
                                </h3>
                                <p className="text-lg text-gray-600 leading-relaxed">
                                    A piece of paper can't capture your creativity, communication, or problem-solving abilities.
                                </p>
                            </div>
                        </motion.div>

                        {/* Item 2 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="flex flex-col items-center text-center bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
                        >
                            <div className="flex-shrink-0 w-16 h-16 rounded-2xl bg-purple-50 flex items-center justify-center mb-6">
                                <Users className="w-8 h-8 text-purple-600" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                                    Candidates get ignored
                                </h3>
                                <p className="text-lg text-gray-600 leading-relaxed">
                                    Great talent gets lost in applicant tracking systems and keyword filters.
                                </p>
                            </div>
                        </motion.div>

                        {/* Item 3 */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.4 }}
                            className="flex flex-col items-center text-center bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
                        >
                            <div className="flex-shrink-0 w-16 h-16 rounded-2xl bg-purple-50 flex items-center justify-center mb-6">
                                <Hourglass className="w-8 h-8 text-purple-600" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                                    Hiring is slow and biased
                                </h3>
                                <p className="text-lg text-gray-600 leading-relaxed">
                                    Traditional processes favor pedigree over potential, leaving diverse talent behind.
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* THE SOLUTION SECTION */}
            <section id="solution" className="py-16 md:py-24 bg-white">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12 md:mb-16">
                        <span className="inline-block px-4 py-2 rounded-full bg-purple-100 text-purple-700 font-semibold text-sm mb-6">
                            The Solution
                        </span>
                        <h2 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight mb-4 px-2">
                            <span className="text-[var(--primary)] block md:inline"> Spotlytt lets your skills speak</span> louder than your resume
                        </h2>

                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 max-w-5xl mx-auto px-4">
                        {/* Card 1 */}
                        <motion.div
                            whileHover={{ y: -5 }}
                            className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100"
                        >
                            <div className="w-14 h-14 bg-purple-600 rounded-xl flex items-center justify-center mb-6 text-white text-center mx-auto md:mx-0">
                                <Video size={28} />
                            </div>
                            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3 text-center md:text-left">Skill Videos</h3>
                            <p className="text-base md:text-lg text-gray-600 leading-relaxed text-center md:text-left">
                                Record clips showcasing your real abilities. Show, don't tell
                            </p>
                        </motion.div>

                        {/* Card 2 */}
                        <motion.div
                            whileHover={{ y: -5 }}
                            className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100"
                        >
                            <div className="w-14 h-14 bg-purple-600 rounded-xl flex items-center justify-center mb-6 text-white text-center mx-auto md:mx-0">
                                <TrendingUp size={28} />
                            </div>
                            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3 text-center md:text-left">Trending Skills</h3>
                            <p className="text-base md:text-lg text-gray-600 leading-relaxed text-center md:text-left">
                                Discover how other are showcasing their expertise. See and adapt

                            </p>
                        </motion.div>

                        {/* Card 3 */}
                        <motion.div
                            whileHover={{ y: -5 }}
                            className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100"
                        >
                            <div className="w-14 h-14 bg-purple-600 rounded-xl flex items-center justify-center mb-6 text-white text-center mx-auto md:mx-0">
                                <Send size={28} />
                            </div>
                            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3 text-center md:text-left">Video Job Applications</h3>
                            <p className="text-base md:text-lg text-gray-600 leading-relaxed text-center md:text-left">
                                Apply with personality, not paperwork. Let them see the real you
                            </p>
                        </motion.div>

                        {/* Card 4 */}
                        <motion.div
                            whileHover={{ y: -5 }}
                            className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100"
                        >
                            <div className="w-14 h-14 bg-purple-600 rounded-xl flex items-center justify-center mb-6 text-white text-center mx-auto md:mx-0">
                                <Search size={28} />
                            </div>
                            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3 text-center md:text-left">Talent Discovery Feed</h3>
                            <p className="text-base md:text-lg text-gray-600 leading-relaxed text-center md:text-left">
                                Recruiters browse your profile like reels. Get discovered based on what you can do
                            </p>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS SECTION */}
            <section id="how-it-works" className="py-16 md:py-24 bg-white">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12 md:mb-16">
                        <span className="inline-block px-4 py-2 rounded-full bg-purple-100 text-purple-700 font-semibold text-sm mb-6">
                            How It Works
                        </span>
                        <h2 className="text-3xl md:text-5xl font-bold text-gray-900 tracking-tight">
                            5 Steps to show your Skills
                        </h2>
                    </div>

                    <div className="relative max-w-6xl mx-auto">
                        {/* Connecting Line */}
                        <div className="hidden md:block absolute top-10 left-0 w-full h-0.5 bg-gray-200 rounded-full -translate-y-1/2 z-0" />

                        {/* Vertical line for mobile */}
                        <div className="md:hidden absolute top-0 bottom-0 left-1/2 w-0.5 bg-gray-300 rounded-full -translate-x-1/2 z-0" />

                        <div className="grid grid-cols-1 md:grid-cols-5 gap-12 md:gap-8 relative z-10">
                            {/* Step 1 */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="flex flex-col items-center text-center"
                            >
                                <div className="relative mb-6">
                                    <div className="w-20 h-20 rounded-2xl border-2 border-gray-100 flex items-center justify-center bg-white shadow-sm z-10 relative">
                                        <UserPlus className="w-8 h-8 text-purple-600" />
                                    </div>
                                    <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-sm border-4 border-white z-20">
                                        1
                                    </div>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 tracking-wide px-2">Build Profile</h3>
                            </motion.div>

                            {/* Step 2 */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="flex flex-col items-center text-center"
                            >
                                <div className="relative mb-6">
                                    <div className="w-20 h-20 rounded-2xl border-2 border-gray-100 flex items-center justify-center bg-white shadow-sm z-10 relative">
                                        <Video className="w-8 h-8 text-purple-600" />
                                    </div>
                                    <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-sm border-4 border-white z-20">
                                        2
                                    </div>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 tracking-wide px-2">Record Skill Videos & Audios</h3>
                            </motion.div>

                            {/* Step 3 */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="flex flex-col items-center text-center"
                            >
                                <div className="relative mb-6">
                                    <div className="w-20 h-20 rounded-2xl border-2 border-gray-100 flex items-center justify-center bg-white shadow-sm z-10 relative">
                                        <Eye className="w-8 h-8 text-purple-600" />
                                    </div>
                                    <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-sm border-4 border-white z-20">
                                        3
                                    </div>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 tracking-wide px-2">Get Discovered</h3>
                            </motion.div>

                            {/* Step 4 */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                                className="flex flex-col items-center text-center"
                            >
                                <div className="relative mb-6">
                                    <div className="w-20 h-20 rounded-2xl border-2 border-gray-100 flex items-center justify-center bg-white shadow-sm z-10 relative">
                                        <Search className="w-8 h-8 text-purple-600" />
                                    </div>
                                    <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-sm border-4 border-white z-20">
                                        4
                                    </div>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 tracking-wide px-2">Browse People with Real Skills</h3>
                            </motion.div>

                            {/* Step 5 */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 }}
                                className="flex flex-col items-center text-center"
                            >
                                <div className="relative mb-6">
                                    <div className="w-20 h-20 rounded-2xl border-2 border-gray-100 flex items-center justify-center bg-white shadow-sm z-10 relative">
                                        <Users className="w-8 h-8 text-purple-600" />
                                    </div>
                                    <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-sm border-4 border-white z-20">
                                        5
                                    </div>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 tracking-wide px-2">Network with like Minded People</h3>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* BUILT FOR YOU SECTION */}
            <section className="py-16 md:py-24 bg-white " >
                <div className="container mx-auto px-4 ">
                    <div className="text-center mb-12 md:mb-16 ">
                        <span className="inline-block px-4 py-2 rounded-full bg-purple-100 text-purple-700 font-semibold text-sm mb-6">
                            Built For You
                        </span>
                        <h2 className="text-3xl md:text-5xl font-bold text-gray-900 tracking-tight px-2">
                            Your skill are your core asset. <span className="text-[var(--primary)] block md:inline">So we made it visual</span>
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto px-4">
                        {/* For Job Seekers */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5 }}
                            className="bg-white p-6 md:p-10 rounded-3xl shadow-sm border border-gray-100 hover:shadow-lg transition-shadow"
                        >
                            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 mb-8 text-center sm:text-left">
                                <div className="w-16 h-16 bg-purple-600 rounded-2xl flex items-center justify-center text-white shrink-0">
                                    <User size={32} />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold text-gray-900">For Candidates</h3>
                                    <p className="text-gray-500 text-lg">Show your true potential</p>
                                </div>
                            </div>
                            <ul className="space-y-4">
                                {[
                                    "Build a portfolio that shows real abilities",
                                    "Stand out with skill videos, not just text",
                                    "Get discovered by recruiters scrolling for talent",
                                    "Apply to jobs with video introductions",
                                    "Skip the resume black hole forever"
                                ].map((item, index) => (
                                    <li key={index} className="flex items-start gap-4">
                                        <div className="mt-1 flex-shrink-0 w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center">
                                            <CheckCircle className="w-4 h-4 text-purple-600" />
                                        </div>
                                        <span className="text-gray-700 text-base md:text-lg">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>

                        {/* For Recruiters */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="bg-white p-6 md:p-10 rounded-3xl shadow-sm border border-gray-100 hover:shadow-lg transition-shadow"
                        >
                            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 mb-8 text-center sm:text-left">
                                <div className="w-16 h-16 bg-purple-600 rounded-2xl flex items-center justify-center text-white shrink-0">
                                    <Briefcase size={32} />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold text-gray-900">For Recruiters</h3>
                                    <p className="text-gray-500 text-lg">See real talent, hire smarter</p>
                                </div>
                            </div>
                            <ul className="space-y-4">
                                {[
                                    "Discover diverse talent beyond traditional filters",
                                    "Access a curated feed of verified professionals",
                                    "See candidates in action before interviews",
                                    "Reduce time-to-hire with video screening",
                                    "Make human centered hiring decisions"
                                ].map((item, index) => (
                                    <li key={index} className="flex items-start gap-4">
                                        <div className="mt-1 flex-shrink-0 w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center">
                                            <CheckCircle className="w-4 h-4 text-purple-600" />
                                        </div>
                                        <span className="text-gray-700 text-base md:text-lg">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="pt-12 md:pt-16 pb-3 bg-white relative overflow-hidden ">
                <div className="w-full px-2 md:px-4 ">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        className="relative rounded-[2rem] md:rounded-[3rem] overflow-hidden px-6 py-24 md:px-12 md:py-48 text-center bg-gradient-to-br from-purple-600 via-violet-600 to-indigo-600 shadow-2xl"
                    >
                        {/* Background Glow */}
                        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                            <div className="absolute -top-24 -left-24 w-100 h-100 md:w-96 md:h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
                            <div className="absolute -bottom-24 -right-24 w-100 h-100 md:w-96 md:h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
                        </div>

                        <div className="relative z-10 max-w-5xl mx-auto">
                            <h2 className="text-3xl md:text-6xl font-bold text-white mb-8 md:mb-10 tracking-tight leading-time">
                                Join the Future of Skill Discovery
                            </h2>

                            <div className="flex flex-col sm:flex-row gap-4 md:gap-6 justify-center items-center">
                                <Button onClick={() => navigate('/auth')} className="w-full sm:w-auto !bg-white !text-purple-600 hover:!bg-gray-50 px-8 py-4 md:px-12 md:py-5 text-lg font-bold shadow-xl flex items-center justify-center gap-2 hover:scale-105 transition-transform rounded-2xl">
                                    Join Free <ArrowRight className="w-5 h-5" />
                                </Button>
                                <Button
                                    onClick={() => navigate('/recruiter-access')}
                                    className="w-full sm:w-auto !bg-white/20 !text-white border border-purple-500/30 hover:bg-purple-900/60 px-8 py-4 md:px-12 md:py-5 text-lg font-bold shadow-lg transition-colors rounded-2xl backdrop-blur-sm"
                                >
                                    Request Recruiter Access
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default LandingPage;
