import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Twitter, Linkedin } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-gray-900 text-white py-12 md:py-16">
            <div className="container mx-auto px-6 md:px-4 grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-8 text-center md:text-left">
                <div className="col-span-1 md:col-span-1">
                    <h3 className="text-2xl font-bold font-heading mb-4 text-[var(--primary-light)]">Spotlytt</h3>
                    <p className="text-gray-400 leading-relaxed">A skill discovery platform where candidates showcase their real abilities through short videos and audios.</p>
                    <div className="mt-8 pt-8 border-t border-gray-800 text-gray-500 text-sm md:text-base">
                        © {new Date().getFullYear()} Spotlytt. All rights reserved.
                    </div>
                </div>

                <div>
                    <h4 className="font-bold text-lg mb-4">Company</h4>
                    <ul className="space-y-3 text-gray-400">
                        <li>
                            <Link
                                to="/#solution"
                                className="hover:text-white transition-colors"
                                onClick={() => {
                                    const element = document.getElementById('solution');
                                    if (element) element.scrollIntoView({ behavior: 'smooth' });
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
                                    const element = document.getElementById('how-it-works');
                                    if (element) element.scrollIntoView({ behavior: 'smooth' });
                                }}
                            >
                                How it works
                            </Link>
                        </li>
                        <li><Link to="/faq" className="hover:text-white transition-colors">FAQs</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="font-bold text-lg mb-4"><br></br></h4>
                    <ul className="space-y-3 text-gray-400">
                        <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
                        <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                        <li><Link to="/terms" className="hover:text-white transition-colors">Terms and Conditions</Link></li>
                    </ul>
                </div>

                {/* <div>
                    <h4 className="font-bold text-lg mb-4">Social</h4>
                    <div className="flex justify-center md:justify-start gap-4">
                        <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-[var(--primary)] hover:text-white transition-all">
                            <Twitter size={20} />
                        </a>
                        <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-[var(--primary)] hover:text-white transition-all">
                            <Github size={20} />
                        </a>
                        <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-[var(--primary)] hover:text-white transition-all">
                            <Linkedin size={20} />
                        </a>
                    </div>
                </div> */}
            </div>

        </footer>
    );
};

export default Footer;
