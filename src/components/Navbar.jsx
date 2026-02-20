import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, ArrowRight, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Button from './Button';

const Navbar = ({ className = "" }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const navLinks = [
        { name: 'Why Spotlytt', path: '/#solution' },
        { name: 'How it works', path: '/#how-it-works' },
    ];

    const onLogoutClick = () => {
        logout();
        setIsOpen(false);
        navigate('/');
    };

    const handleSearch = (e) => {
        // Implement search logic or just basic UI for now
        console.log("Searching:", e.target.value);
    };

    return (
        <nav className={`fixed top-0 w-full bg-[var(--bg-white)]/80 backdrop-blur-md z-50 shadow-sm border-b border-gray-100 transition-transform duration-300 ${className}`}>
            <div className="container mx-auto px-4 py-3 md:py-4 flex justify-between items-center relative">
                {/* Left Side: Logo & Search */}
                <div className="flex items-center gap-6">
                    <Link to="/" className="flex items-center gap-2 text-2xl md:text-3xl font-bold font-heading text-[var(--primary)] z-50 relative shrink-0">
                        Spotlytt
                    </Link>

                    {user && (
                        <div className="hidden md:flex items-center relative">
                            <Search className="absolute left-3 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search..."
                                className="pl-10 pr-4 py-3 bg-white border-2 border-purple-600 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 w-64 transition-all"
                                onChange={handleSearch}
                            />
                        </div>
                    )}
                </div>

                {/* Center: Nav Links */}
                <div className="hidden md:flex items-center gap-8 absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    {user ? (
                        <>
                            <Link to="/feed" className="text-base md:text-lg font-bold text-[var(--primary)] hover:text-purple-700 transition-colors">
                                Explore
                            </Link>
                            <Link to="/jobs" className="text-base md:text-lg font-bold text-[var(--primary)] hover:text-purple-700 transition-colors">
                                Jobs
                            </Link>
                            <Link to="/messages" className="text-base md:text-lg font-bold text-[var(--primary)] hover:text-purple-700 transition-colors">
                                Messages
                            </Link>
                            <Link to="/people" className="text-base md:text-lg font-bold text-[var(--primary)] hover:text-purple-700 transition-colors">
                                People
                            </Link>
                            <Link to="/profile" className="text-base md:text-lg font-bold text-[var(--primary)] hover:text-purple-700 transition-colors">
                                Profile
                            </Link>
                        </>
                    ) : (
                        navLinks.map((link) => (
                            <Link
                                key={link.name}
                                to={link.path}
                                className="text-base md:text-lg font-bold text-[var(--primary)] hover:text-purple-700 transition-colors"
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
                        ))
                    )}
                </div>

                {/* Right Side: Auth/Profile */}
                <div className="hidden md:flex items-center gap-4">
                    {user ? (
                        <div className="relative">
                            <button
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                onBlur={() => setTimeout(() => setIsProfileOpen(false), 200)} // Delay to allow click on dropdown items
                                className="flex items-center gap-2 hover:bg-gray-50 p-2 rounded-full transition-colors focus:outline-none"
                            >
                                <div className="w-10 h-10 bg-[var(--primary)] rounded-full flex items-center justify-center text-white font-bold text-sm">
                                    {user.avatar || 'JD'}
                                </div>
                                <span className="font-medium text-[var(--text-main)] max-w-[150px] truncate">{user.name}</span>
                            </button>

                            {/* Dropdown Menu */}
                            {isProfileOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                                    <div className="px-4 py-2 border-b border-gray-100 mb-2">
                                        <p className="text-xs text-gray-500 font-bold uppercase">Signed in as</p>
                                        <p className="text-sm font-bold text-gray-900 truncate">{user.email}</p>
                                    </div>
                                    <Link
                                        to="/profile"
                                        className="block px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-purple-600 transition-colors"
                                        onClick={() => setIsProfileOpen(false)}
                                    >
                                        My Profile
                                    </Link>
                                    <Link
                                        to="/settings"
                                        className="block px-4 py-2 text-gray-700 hover:bg-gray-50 hover:text-purple-600 transition-colors"
                                        onClick={() => setIsProfileOpen(false)}
                                    >
                                        Settings
                                    </Link>
                                    <div className="border-t border-gray-100 my-1"></div>
                                    <button
                                        onClick={onLogoutClick}
                                        className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                                    >
                                        <LogOut size={16} /> Logout
                                    </button>
                                </div>
                            )}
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
                    {user ? (
                        <>
                            <Link
                                to="/feed"
                                className="text-2xl font-bold text-[var(--text-main)] hover:text-[var(--primary)] border-b border-gray-100 pb-2"
                                onClick={() => setIsOpen(false)}
                            >
                                Explore
                            </Link>
                            <Link
                                to="/jobs"
                                className="text-2xl font-bold text-[var(--text-main)] hover:text-[var(--primary)] border-b border-gray-100 pb-2"
                                onClick={() => setIsOpen(false)}
                            >
                                Jobs
                            </Link>
                            <Link
                                to="/messages"
                                className="text-2xl font-bold text-[var(--text-main)] hover:text-[var(--primary)] border-b border-gray-100 pb-2"
                                onClick={() => setIsOpen(false)}
                            >
                                Chat
                            </Link>
                            <Link
                                to="/people"
                                className="text-2xl font-bold text-[var(--text-main)] hover:text-[var(--primary)] border-b border-gray-100 pb-2"
                                onClick={() => setIsOpen(false)}
                            >
                                People
                            </Link>
                        </>
                    ) : (
                        navLinks.map((link) => (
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
                        ))
                    )}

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
                                onClick={onLogoutClick}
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
