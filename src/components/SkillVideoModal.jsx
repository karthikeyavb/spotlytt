import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X, Play, MessageCircle, Send, Eye, Award,
    UserPlus, MoreHorizontal, Tag, FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getInitials } from '../utils/avatarUtils';
import { api } from '../services/api';

const SkillVideoModal = ({ video, onClose }) => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [followed, setFollowed] = useState(false);
    const [badgeGiven, setBadgeGiven] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [comments, setComments] = useState([]);

    useEffect(() => {
        if (!video) return;
        const fetchComments = async () => {
            try {
                const data = await api.posts.getComments(video.id);
                setComments(data);
            } catch (error) {
                console.error("Failed to fetch comments", error);
            }
        };
        fetchComments();
    }, [video]);

    if (!video) return null;

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!commentText.trim() || !user) return;
        try {
            await api.posts.addComment(video.id, user.id, commentText);
            setComments(prev => [
                ...prev, // Keep older text
                {
                    id: Date.now(),
                    user: user?.full_name || user?.name || 'You',
                    avatar: user?.avatar_url || user?.avatar,
                    userObj: user,
                    text: commentText,
                    time: 'Just now'
                }
            ]);
            setCommentText('');
        } catch (error) {
            console.error("Failed to add comment", error);
            showToast("Failed to post comment", "error");
        }
    };

    const handleGiveBadge = async () => {
        if (!user) {
            showToast("Please login to give a badge", "error");
            return;
        }

        // Optimistic UI update
        const newBadgeState = !badgeGiven;
        setBadgeGiven(newBadgeState);

        try {
            await api.posts.like(video.id, user.id);
        } catch (error) {
            console.error("Failed to toggle badge", error);
            // Revert on failure
            setBadgeGiven(!newBadgeState);
            showToast("Failed to process your request", "error");
        }
    };

    return (
        <AnimatePresence>
            {/* Backdrop */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
                onClick={onClose}
            >
                {/* Modal Container */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.92, y: 30 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, y: 30 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Left — Video Area */}
                    <div className="relative w-full md:w-[55%] aspect-[9/16] md:aspect-auto md:min-h-[520px] flex-shrink-0">
                        <div className={`absolute inset-0 ${video.color} flex items-center justify-center`}>
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
                            <motion.div
                                animate={{ scale: [1, 1.08, 1] }}
                                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                                className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center ring-1 ring-white/40 shadow-2xl cursor-pointer hover:bg-white/30 transition-colors z-10"
                            >
                                <Play size={36} className="text-white fill-white ml-1" />
                            </motion.div>
                        </div>

                        {/* Overlays on video */}
                        <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-2">
                            {video.tags.map(tag => (
                                <span key={tag} className="bg-black/40 backdrop-blur-md text-white text-xs font-semibold px-3 py-1 rounded-full border border-white/10">
                                    {tag}
                                </span>
                            ))}
                        </div>
                        <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 bg-black/40 backdrop-blur-md text-white text-xs font-medium px-3 py-1.5 rounded-full border border-white/10">
                            <Eye size={14} />
                            {video.views_count || video.views || 0} views
                        </div>

                        {/* Close on mobile */}
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 md:hidden z-20 w-9 h-9 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* Right — Details Panel */}
                    <div className="flex-grow flex flex-col min-w-0 md:w-[45%]">
                        {/* Header */}
                        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div 
                                    className="w-11 h-11 bg-gradient-to-br from-[var(--primary)] to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md overflow-hidden shrink-0 cursor-pointer"
                                    onClick={(e) => { e.stopPropagation(); window.location.href = `/${video.username}`; }}
                                >
                                    {video.avatar || video.user_avatar ? (
                                        <img src={video.avatar || video.user_avatar} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                        getInitials({ name: video.user })
                                    )}
                                </div>
                                <div>
                                    <h3 
                                        className="font-bold text-gray-900 text-sm leading-tight cursor-pointer hover:underline"
                                        onClick={(e) => { e.stopPropagation(); window.location.href = `/${video.username}`; }}
                                    >
                                        {video.user}
                                    </h3>
                                    <p className="text-xs text-gray-500">@{video.username} • {video.followers || 0} followers</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setFollowed(!followed)}
                                    className={`flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-full transition-all ${followed
                                        ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                        : 'bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)] shadow-md'
                                        }`}
                                >
                                    <UserPlus size={14} />
                                    {followed ? 'Following' : 'Follow'}
                                </button>
                                <button
                                    onClick={onClose}
                                    className="hidden md:flex w-9 h-9 items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-500"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Skill Title & Description */}
                        <div className="px-5 py-4 border-b border-gray-100">
                            <div className="flex items-center gap-1.5 mb-1.5">
                                <Tag size={16} className="text-purple-500" />
                                <span className="text-sm font-bold text-gray-700">Skill Tag</span>
                            </div>
                            <h2 className="font-bold text-lg text-gray-900 mb-4">{video.skill}</h2>

                            <div className="flex items-center gap-1.5 mb-1.5">
                                <FileText size={16} className="text-green-500" />
                                <span className="text-sm font-bold text-gray-700">Description</span>
                            </div>
                            <p className="text-sm text-gray-600 leading-relaxed">{video.description}</p>
                        </div>

                        <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
                            <div className="flex items-center gap-5">
                                <button className="flex items-center gap-1.5 text-gray-500 hover:text-[var(--primary)] transition-colors">
                                    <MessageCircle size={20} />
                                    <span className="text-sm font-semibold text-gray-600">{comments.length}</span>
                                </button>
                                <button className="flex items-center gap-1.5 text-gray-500 hover:text-green-500 transition-colors">
                                    <Send size={20} />
                                    <span className="text-sm font-semibold text-gray-600">Message</span>
                                </button>
                            </div>
                            <button
                                onClick={handleGiveBadge}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${badgeGiven
                                    ? 'bg-amber-100 text-amber-700 border border-amber-300'
                                    : 'bg-gray-100 text-gray-600 hover:bg-amber-50 hover:text-amber-600 border border-gray-200'
                                    }`}
                            >
                                <Award size={16} className={badgeGiven ? 'text-amber-500 fill-amber-200' : ''} />
                                {badgeGiven ? 'Badge Given!' : 'Give Badge'}
                            </button>
                        </div>

                        {/* Comments */}
                        <div className="flex-grow overflow-y-auto px-5 py-4 space-y-4 min-h-0">
                            {comments.map(c => (
                                <div key={c.id} className="flex gap-3">
                                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-xs font-bold text-gray-600 flex-shrink-0 overflow-hidden">
                                        {c.avatar && c.avatar.startsWith('http') ? (
                                            <img src={c.avatar} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            c.userObj ? getInitials(c.userObj) : (c.avatar || c.user?.charAt(0) || 'U')
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-sm">
                                            <span className="font-bold text-gray-900 mr-1.5">{c.user}</span>
                                            <span className="text-gray-700">{c.text}</span>
                                        </p>
                                        <span className="text-xs text-gray-400 mt-0.5 block">{c.time}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Comment Input */}
                        <form onSubmit={handleAddComment} className="border-t border-gray-100 px-5 py-3 flex items-center gap-3">
                            <input
                                type="text"
                                value={commentText}
                                onChange={(e) => setCommentText(e.target.value)}
                                placeholder="Add a comment..."
                                className="flex-grow bg-gray-50 border border-gray-200 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)] transition-all"
                            />
                            <button
                                type="submit"
                                disabled={!commentText.trim()}
                                className="w-9 h-9 bg-[var(--primary)] text-white rounded-full flex items-center justify-center hover:bg-[var(--primary-dark)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
                            >
                                <Send size={16} />
                            </button>
                        </form>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default SkillVideoModal;
