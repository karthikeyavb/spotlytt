import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, LogOut, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from './Button';

const Navbar = ({ className = "" }) => {
    const [isOpen, setIsOpen] = useState(false);
    const { user, logout } = useAuth();
    const location = useLocation();

    const navLinks = [
        { name: 'Why Spotlytt', path: '/#solution' },
        { name: 'How it works', path: '/#how-it-works' },
    ];

    const handleLogout = () => {
        logout();
        setIsOpen(false);
    };

    return (
        <nav className={`fixed top-0 w-full bg-[var(--bg-white)]/80 backdrop-blur-md z-50 shadow-sm border-b border-gray-100 transition-transform duration-300 ${className}`}>
            <div className="container mx-auto px-4 py-3 md:py-4 flex justify-between items-center">
                <div className="flex items-center gap-4 md:gap-12">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 text-2xl md:text-3xl font-bold font-heading text-[var(--primary)] z-50 relative">
                        Spotlytt
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-8">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                to={link.path}
                                className="text-base md:text-xl font-bold text-[var(--primary)] hover:text-purple-700 transition-colors"
                                onClick={() => {
                                    if (link.path.startsWith('/#')) {
                                        const id = link.path.substring(2);
                                        const element = document.getElementById(id);
                                        if (element) element.scrollIntoView({ behavior: 'smooth' });
                                    }
                                }}
                            >
                                {link.name}
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Auth Buttons / Profile */}
                <div className="hidden md:flex items-center gap-4">
                    {user ? (
                        <div className="flex items-center gap-4">
                            <Link to="/profile" className="flex items-center gap-2 hover:bg-gray-50 p-2 rounded-full transition-colors">
                                <div className="w-10 h-10 bg-[var(--primary)] rounded-full flex items-center justify-center text-white font-bold text-sm">
                                    {user.avatar || 'JD'}
                                </div>
                                <span className="font-medium text-[var(--text-main)] max-w-[150px] truncate">{user.name}</span>
                            </Link>
                            <button
                                onClick={logout}
                                className="text-gray-500 hover:text-red-500 transition-colors"
                                title="Logout"
                            >
                                <LogOut size={20} />
                            </button>
                        </div>
                    ) : (
                        <>
                            <Link to="/auth">
                                <Button variant="outline" className="px-5 py-2 rounded-full border-gray-300 text-[var(--text-main)] hover:bg-[var(--primary)] hover:text-white hover:border-[var(--primary)] transition-colors text-sm md:text-base">
                                    Login
                                </Button>
                            </Link>
                            <Link to="/auth">
                                <Button variant="primary" className="px-5 py-2 rounded-full text-white shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 flex items-center gap-2 text-sm md:text-base">
                                    Join Now <ArrowRight size={18} />
                                </Button>
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile Toggle */}
                <button
                    className="md:hidden text-[var(--text-main)] z-50 relative focus:outline-none"
                    onClick={() => setIsOpen(!isOpen)}
                    aria-label="Toggle menu"
                >
                    {isOpen ? <X size={28} /> : <Menu size={28} />}
                </button>
            </div>

            {/* Mobile Menu */}
            <div className={`fixed inset-0 bg-white z-40 flex flex-col pt-24 px-6 md:hidden transition-all duration-300 transform ${isOpen ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0 pointer-events-none'}`}>
                <div className="flex flex-col gap-6">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className="text-2xl font-bold text-[var(--text-main)] hover:text-[var(--primary)] border-b border-gray-100 pb-2"
                            onClick={() => {
                                setIsOpen(false);
                                if (link.path.startsWith('/#')) {
                                    setTimeout(() => {
                                        const id = link.path.substring(2);
                                        const element = document.getElementById(id);
                                        if (element) element.scrollIntoView({ behavior: 'smooth' });
                                    }, 300);
                                }
                            }}
                        >
                            {link.name}
                        </Link>
                    ))}

                    {user ? (
                        <div className="flex flex-col gap-4 mt-4">
                            <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                                <div className="w-12 h-12 bg-[var(--primary)] rounded-full flex items-center justify-center text-white font-bold text-lg">
                                    {user.avatar || 'JD'}
                                </div>
                                <div>
                                    <p className="font-bold text-lg text-[var(--text-main)]">{user.name}</p>
                                    <p className="text-sm text-[var(--text-secondary)]">{user.email || 'User'}</p>
                                </div>
                            </div>

                            <Link
                                to="/profile"
                                className="flex items-center gap-3 text-lg font-medium text-[var(--text-main)] py-2"
                                onClick={() => setIsOpen(false)}
                            >
                                <span>My Profile</span>
                            </Link>

                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-3 text-lg font-medium text-red-600 py-2"
                            >
                                <LogOut size={22} />
                                <span>Logout</span>
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-4 mt-8">
                            <Link to="/auth" onClick={() => setIsOpen(false)}>
                                <Button variant="primary" className="w-full py-4 rounded-xl text-white text-lg font-bold shadow-lg">
                                    Sign Up
                                </Button>
                            </Link>
                            <Link to="/auth" onClick={() => setIsOpen(false)}>
                                <Button variant="outline" className="w-full py-4 rounded-xl border-gray-300 text-[var(--text-main)] hover:bg-gray-50 text-lg font-bold">
                                    Login
                                </Button>
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
