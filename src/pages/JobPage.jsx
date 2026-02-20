import React from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import Navbar from '../components/Navbar';

const JobPage = () => {
    return (
        <div className="min-h-screen bg-[var(--bg-gray)] font-sans flex flex-col">
            <Navbar />

            <div className="flex-grow flex flex-col items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white rounded-[2rem] p-10 md:p-12 shadow-sm border border-gray-100 max-w-lg w-full text-center"
                >
                    <div className="w-20 h-20 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Search size={32} className="text-purple-600" />
                    </div>

                    <h1 className="text-3xl font-bold text-gray-900 mb-4">Job Board Updating</h1>

                    <p className="text-gray-500 text-lg leading-relaxed mb-1">
                        We're curating the best opportunities for you.
                    </p>
                    <p className="text-purple-600 font-bold text-lg">
                        The job board updates in 3 to 4 days.
                    </p>
                </motion.div>
            </div>
        </div>
    );
};

export default JobPage;
