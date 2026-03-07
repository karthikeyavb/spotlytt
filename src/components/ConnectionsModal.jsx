import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { getInitials } from '../utils/avatarUtils';

const ConnectionsModal = ({ isOpen, onClose, initialTab = 'followers', followers = [], following = [], onNavigateToProfile }) => {
    const [activeTab, setActiveTab] = useState(initialTab);

    if (!isOpen) return null;

    const displayList = activeTab === 'followers' ? followers : following;

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 20 }}
                        className="relative w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[80vh] z-[201]"
                    >
                        {/* Header & Tabs */}
                        <div className="px-6 pt-6 pb-4 border-b border-gray-100 flex justify-between items-center relative">
                            <div className="flex gap-6">
                                <button
                                    className={`text-lg font-bold pb-2 transition-colors relative ${activeTab === 'followers' ? 'text-gray-900' : 'text-gray-400 hover:text-gray-600'}`}
                                    onClick={() => setActiveTab('followers')}
                                >
                                    Followers {followers?.length > 0 && <span className="text-sm rounded-full bg-gray-100 px-2 py-0.5 ml-1">{followers.length}</span>}
                                    {activeTab === 'followers' && (
                                        <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-1 bg-[var(--primary)] rounded-full" />
                                    )}
                                </button>
                                <button
                                    className={`text-lg font-bold pb-2 transition-colors relative ${activeTab === 'following' ? 'text-gray-900' : 'text-gray-400 hover:text-gray-600'}`}
                                    onClick={() => setActiveTab('following')}
                                >
                                    Following {following?.length > 0 && <span className="text-sm rounded-full bg-gray-100 px-2 py-0.5 ml-1">{following.length}</span>}
                                    {activeTab === 'following' && (
                                        <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-1 bg-[var(--primary)] rounded-full" />
                                    )}
                                </button>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 bg-gray-100/50 hover:bg-gray-100 rounded-full text-gray-500 transition-colors focus:outline-none"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* List Area */}
                        <div className="flex-1 overflow-y-auto p-2 min-h-[300px]">
                            {displayList && displayList.length > 0 ? (
                                <ul className="space-y-1">
                                    {displayList.map(user => (
                                        <li
                                            key={user.id}
                                            className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-2xl cursor-pointer transition-colors"
                                            onClick={() => {
                                                onClose();
                                                onNavigateToProfile(user.username || user.id);
                                            }}
                                        >
                                            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold text-lg overflow-hidden shrink-0 border border-purple-200">
                                                {user.avatar_url ? (
                                                    <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                                                ) : (
                                                    getInitials(user)
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-bold text-gray-900 truncate">{user.full_name}</h4>
                                                {user.headline && <p className="text-xs text-gray-500 truncate">{user.headline}</p>}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-gray-400 p-8 text-center space-y-2">
                                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-2">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="opacity-40"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                                    </div>
                                    <p className="font-medium text-gray-500">No {activeTab} yet</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default ConnectionsModal;
