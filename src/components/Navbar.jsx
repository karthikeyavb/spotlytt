import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, ArrowRight, Search, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import Button from './Button';
import { getInitials } from '../utils/avatarUtils';

const Navbar = ({ className = "" }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const { user, logout } = useAuth();
    const { notifications, unreadCount, dismissNotification, clearAllNotifications } = useNotifications() || { notifications: [], unreadCount: 0 };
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
                <div className="flex items-center gap-4 md:gap-6">
                    <Link to="/" className="flex items-center gap-2 text-xl md:text-3xl font-bold font-heading text-[var(--primary)] z-50 relative shrink-0">
                        Spotlytt
                    </Link>

                    {user && (
                        <div className="hidden lg:flex items-center relative">
                            <Search className="absolute left-3 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search..."
                                className="pl-10 pr-4 py-2.5 bg-white border-2 border-purple-100 rounded-full text-sm focus:outline-none focus:border-purple-500 w-48 xl:w-64 transition-all"
                                onChange={handleSearch}
                            />
                        </div>
                    )}
                </div>

                {/* Center: Nav Links */}
                <div className="hidden lg:flex items-center gap-4 lg:gap-8 absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    {user ? (
                        <>
                            <Link to="/feed" className="text-sm lg:text-base font-bold text-[var(--primary)] hover:text-purple-700 transition-colors whitespace-nowrap">
                                Explore
                            </Link>
                            <Link to="/jobs" className="text-sm lg:text-base font-bold text-[var(--primary)] hover:text-purple-700 transition-colors whitespace-nowrap">
                                Jobs
                            </Link>
                            <Link to="/messages" className="text-sm lg:text-base font-bold text-[var(--primary)] hover:text-purple-700 transition-colors whitespace-nowrap">
                                Messages
                            </Link>
                            <Link to="/people" className="text-sm lg:text-base font-bold text-[var(--primary)] hover:text-purple-700 transition-colors whitespace-nowrap">
                                People
                            </Link>
                            <Link to="/profile" className="text-sm lg:text-base font-bold text-[var(--primary)] hover:text-purple-700 transition-colors whitespace-nowrap">
                                Profile
                            </Link>
                        </>
                    ) : (
                        navLinks.map((link) => (
                            <Link
                                key={link.name}
                                to={link.path}
                                className="text-sm lg:text-base font-bold text-[var(--primary)] hover:text-purple-700 transition-colors whitespace-nowrap"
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

                {/* Right Side: Auth/Profile/Notifs */}
                <div className="hidden lg:flex items-center gap-4">
                    {user ? (
                        <>
                            {/* Notification Bell */}
                            <div className="relative">
                                <button
                                    onClick={() => { setIsNotifOpen(!isNotifOpen); setIsProfileOpen(false); }}
                                    className="p-2 text-gray-500 hover:bg-gray-50 hover:text-purple-600 rounded-full transition-colors focus:outline-none relative"
                                >
                                    <Bell size={24} />
                                    {unreadCount > 0 && (
                                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                                    )}
                                </button>

                                {/* Notifications Dropdown */}
                                {isNotifOpen && (
                                    <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                                        <div className="px-4 py-2 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
                                            <h3 className="font-bold text-gray-900">Notifications</h3>
                                            {notifications.length > 0 && (
                                                <button onClick={clearAllNotifications} className="text-xs text-purple-600 font-bold hover:text-purple-700">Clear all</button>
                                            )}
                                        </div>
                                        <div className="divide-y divide-gray-50">
                                            {notifications.length > 0 ? notifications.map(notif => (
                                                <div
                                                    key={notif.id}
                                                    onClick={() => dismissNotification(notif.id)}
                                                    className="p-4 cursor-pointer hover:bg-gray-50 transition-colors flex gap-3 bg-purple-50/30"
                                                >
                                                    <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 bg-gray-100 flex items-center justify-center">
                                                        {notif.from_user?.avatar_url ? (
                                                            <img src={notif.from_user.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="text-gray-400 font-bold">{notif.from_user?.full_name?.charAt(0) || 'U'}</div>
                                                        )}
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-sm font-bold text-gray-900">
                                                            {notif.message}
                                                        </p>
                                                        <p className="text-xs text-gray-400 mt-1">
                                                            {new Date(notif.created_at).toLocaleDateString()} at {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </p>
                                                    </div>
                                                    <div className="w-2 h-2 rounded-full bg-purple-600 mt-1 shrink-0"></div>
                                                </div>
                                            )) : (
                                                <div className="p-8 text-center text-gray-400 text-sm">
                                                    No notifications yet
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="relative">
                                <button
                                    onClick={() => { setIsProfileOpen(!isProfileOpen); setIsNotifOpen(false); }}
                                    className="flex items-center gap-2 hover:bg-gray-50 p-2 rounded-full transition-colors focus:outline-none"
                                >
                                    <div className="w-10 h-10 bg-[var(--primary)] rounded-full flex items-center justify-center text-white font-bold text-sm overflow-hidden shrink-0">
                                        {user.avatar_url || user.avatar ? (
                                            <img src={user.avatar_url || user.avatar} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            getInitials(user)
                                        )}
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
                        </>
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

                {/* Mobile Toggle & Icons */}
                <div className="lg:hidden flex items-center gap-4 z-50 relative">
                    {user && (
                        <button
                            onClick={() => { setIsNotifOpen(!isNotifOpen); setIsProfileOpen(false); setIsOpen(false); }}
                            className="p-1 text-[var(--text-main)] focus:outline-none relative"
                        >
                            <Bell size={24} />
                            {unreadCount > 0 && (
                                <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-red-500 rounded-full"></span>
                            )}
                        </button>
                    )}
                    <button
                        className="text-[var(--text-main)] focus:outline-none"
                        onClick={() => { setIsOpen(!isOpen); setIsNotifOpen(false); }}
                        aria-label="Toggle menu"
                    >
                        {isOpen ? <X size={28} /> : <Menu size={28} />}
                    </button>
                </div>
            </div>

            {/* Mobile Notifications Panel */}
            {isNotifOpen && user && (
                <div className="absolute top-0 left-0 w-full h-[100dvh] bg-white z-40 flex flex-col pt-20 px-4 lg:hidden animate-in fade-in slide-in-from-top-4">
                    <div className="flex justify-between items-center py-4 border-b border-gray-100">
                        <h2 className="text-2xl font-bold">Notifications</h2>
                        {notifications.length > 0 && (
                            <button onClick={clearAllNotifications} className="text-sm text-purple-600 font-bold">Clear all</button>
                        )}
                    </div>
                    <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
                        {notifications.length > 0 ? notifications.map(notif => (
                            <div
                                key={notif.id}
                                onClick={() => { dismissNotification(notif.id); setIsNotifOpen(false); }}
                                className="py-4 cursor-pointer flex gap-3 bg-purple-50/20"
                            >
                                <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 bg-gray-100 flex items-center justify-center">
                                    {notif.from_user?.avatar_url ? (
                                        <img src={notif.from_user.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="text-gray-400 font-bold text-lg">{notif.from_user?.full_name?.charAt(0) || 'U'}</div>
                                    )}
                                </div>
                                <div className="flex-1">
                                    <p className="text-base font-bold text-gray-900">
                                        {notif.message}
                                    </p>
                                    <p className="text-sm text-gray-400 mt-1">
                                        {new Date(notif.created_at).toLocaleDateString()} at {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                                <div className="w-2.5 h-2.5 rounded-full bg-purple-600 mt-2 shrink-0"></div>
                            </div>
                        )) : (
                            <div className="p-8 text-center text-gray-400">
                                No notifications yet
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Mobile Menu */}
            <div className={`absolute top-0 left-0 w-full h-[100dvh] bg-white z-40 flex flex-col pt-24 px-6 lg:hidden transition-all duration-300 transform ${isOpen ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0 pointer-events-none'}`}>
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
                                Messages
                            </Link>
                            <Link
                                to="/people"
                                className="text-2xl font-bold text-[var(--text-main)] hover:text-[var(--primary)] border-b border-gray-100 pb-2"
                                onClick={() => setIsOpen(false)}
                            >
                                People
                            </Link>
                            <Link
                                to="/profile"
                                className="text-2xl font-bold text-[var(--text-main)] hover:text-[var(--primary)] border-b border-gray-100 pb-2"
                                onClick={() => setIsOpen(false)}
                            >
                                Profile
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
                                <div className="w-12 h-12 bg-[var(--primary)] rounded-full flex items-center justify-center text-white font-bold text-lg overflow-hidden shrink-0">
                                    {user.avatar_url || user.avatar ? (
                                        <img src={user.avatar_url || user.avatar} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                        getInitials(user)
                                    )}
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
