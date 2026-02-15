import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Clock, Search } from 'lucide-react';
import Navbar from '../components/Navbar';

const JobPage = () => {
    return (
        <div className="min-h-screen bg-[var(--bg-gray)] font-sans flex flex-col">
            <Navbar />

            <div className="flex-grow container mx-auto px-4 pt-20 pb-10 flex flex-col justify-center items-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="bg-white p-8 md:p-12 rounded-3xl shadow-sm text-center max-w-lg w-full border border-gray-100 relative overflow-hidden"
                >
                    {/* Decorative Background Elements */}
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[var(--primary)] to-purple-500" />
                    <div className="absolute -right-10 -top-10 w-32 h-32 bg-[var(--primary-light)]/20 rounded-full blur-2xl" />
                    <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-purple-100/50 rounded-full blur-2xl" />

                    <motion.div
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        transition={{
                            type: "spring",
                            stiffness: 260,
                            damping: 20,
                            delay: 0.2
                        }}
                        className="w-20 h-20 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-purple-100"
                    >
                        <Search size={36} className="stroke-[2]" />
                    </motion.div>

                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3 tracking-tight">
                        Job Board Updating
                    </h1>

                    <p className="text-gray-500 text-base md:text-lg mb-8 leading-relaxed">
                        We're curating the best opportunities for you. <br className="hidden md:block" />
                        <span className="font-bold text-purple-600">The job board updates in 3 to 4 days.</span>
                    </p>
                </motion.div>
            </div>
        </div>
    );
};

export default JobPage;
