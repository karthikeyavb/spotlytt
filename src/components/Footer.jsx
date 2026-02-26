import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Twitter, Linkedin, Instagram } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-white border-t border-gray-100 pt-16 md:pt-20 pb-8 md:pb-12 px-4">
            <div className="container mx-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                    {/* Brand Column */}
                    <div className="space-y-6 text-center sm:text-left flex flex-col items-center sm:items-start">
                        <Link to="/" className="text-2xl md:text-3xl font-bold font-heading text-[var(--primary)]">
                            Spotlytt
                        </Link>
                        <p className="text-gray-500 text-base md:text-lg leading-relaxed max-w-sm">
                            The professional skill discovery platform where your talents speak louder than your resume.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div className="text-center sm:text-left">
                        <h4 className="font-bold text-gray-900 text-lg mb-6">Discovery</h4>
                        <ul className="space-y-4">
                            <li><Link to="/feed" className="text-gray-500 hover:text-[var(--primary)] transition-colors">Explore Skills</Link></li>
                            <li><Link to="/people" className="text-gray-500 hover:text-[var(--primary)] transition-colors">Top Professionals</Link></li>
                            <li><Link to="/jobs" className="text-gray-500 hover:text-[var(--primary)] transition-colors">Featured Jobs</Link></li>
                        </ul>
                    </div>

                    {/* Company */}
                    <div className="text-center sm:text-left">
                        <h4 className="font-bold text-gray-900 text-lg mb-6">Spotlytt</h4>
                        <ul className="space-y-4">
                            <li><Link to="/recruiter-access" className="text-gray-500 hover:text-[var(--primary)] transition-colors">For Recruiters</Link></li>
                            <li><Link to="/contact" className="text-gray-500 hover:text-[var(--primary)] transition-colors">Contact Support</Link></li>
                            <li><Link to="/faq" className="text-gray-500 hover:text-[var(--primary)] transition-colors">How it works</Link></li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div className="text-center sm:text-left">
                        <h4 className="font-bold text-gray-900 text-lg mb-6">Legal</h4>
                        <ul className="space-y-4">
                            <li><Link to="/privacy" className="text-gray-500 hover:text-[var(--primary)] transition-colors">Privacy Policy</Link></li>
                            <li><Link to="/terms" className="text-gray-500 hover:text-[var(--primary)] transition-colors">Terms of Service</Link></li>
                        </ul>
                    </div>
                </div>

                <div className="pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
                    <p className="text-gray-400 text-sm">
                        © {new Date().getFullYear()} Spotlytt. All rights reserved.
                    </p>
                    <div className="flex gap-8">
                        <a href="#" className="text-gray-400 hover:text-[var(--primary)] transition-colors" aria-label="Twitter">
                            <Twitter size={20} />
                        </a>
                        <a href="#" className="text-gray-400 hover:text-[var(--primary)] transition-colors" aria-label="LinkedIn">
                            <Linkedin size={20} />
                        </a>
                        <a href="#" className="text-gray-400 hover:text-[var(--primary)] transition-colors" aria-label="Instagram">
                            <Instagram size={20} />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
