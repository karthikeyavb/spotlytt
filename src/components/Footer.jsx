import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Footer = () => {
    const location = useLocation();

    return (
        <footer className="bg-gray-900 text-white py-12 md:py-16">
            <div className="container mx-auto px-6 md:px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-8 text-center sm:text-left">
                <div className="col-span-1 sm:col-span-2 lg:col-span-2 flex flex-col items-center sm:items-start">
                    <h3 className="text-2xl font-bold font-heading mb-4 text-[var(--primary-light)]">Spotlytt</h3>
                    <p className="text-gray-400 leading-relaxed max-w-sm">
                        A skill discovery platform where candidates showcase their real abilities through short videos and audios.
                    </p>
                    <div className="mt-8 pt-8 border-t border-gray-800 text-gray-500 text-sm md:text-base w-full flex justify-center sm:justify-start">
                        © {new Date().getFullYear()} Spotlytt. All rights reserved.
                    </div>
                </div>

                <div className="flex flex-col items-center sm:items-start">
                    <h4 className="font-bold text-lg mb-4 text-white">Company</h4>
                    <ul className="space-y-3 text-gray-400">
                        <li>
                            <Link
                                to="/#solution"
                                className="hover:text-white transition-colors"
                                onClick={() => {
                                    if (location.pathname === '/') {
                                        const element = document.getElementById('solution');
                                        if (element) element.scrollIntoView({ behavior: 'smooth' });
                                    }
                                }}
                            >
                                Why Spotlytt
                            </Link>
                        </li>
                        <li>
                            <Link
                                to="/#how-it-works"
                                className="hover:text-white transition-colors"
                                onClick={() => {
                                    if (location.pathname === '/') {
                                        const element = document.getElementById('how-it-works');
                                        if (element) element.scrollIntoView({ behavior: 'smooth' });
                                    }
                                }}
                            >
                                How it works
                            </Link>
                        </li>
                        <li><Link to="/faq" className="hover:text-white transition-colors">FAQs</Link></li>
                    </ul>
                </div>

                <div className="flex flex-col items-center sm:items-start">
                    <h4 className="font-bold text-lg mb-4 text-white"></h4><br></br>
                    <ul className="space-y-3 text-gray-400">
                        <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
                        <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                        <li><Link to="/terms" className="hover:text-white transition-colors">Terms and Conditions</Link></li>
                    </ul>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
