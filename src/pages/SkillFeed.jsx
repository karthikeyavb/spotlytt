import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Share2, Bookmark, UserPlus, Volume2, VolumeX, Play, MoreHorizontal, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Button from '../components/Button';

const SkillFeed = () => {
    const [muted, setMuted] = useState(true);


    // Mock posts data
    const posts = [
        {
            id: 1,
            user: "Alex Chen",
            role: "Frontend Architect",
            skill: "React Performance Optimization",
            color: "bg-gradient-to-br from-[#4f46e5] to-[#7c3aed]", // Indigo to Violet
            views: "1.2k",
            likes: "120",
            comments: "15",
            description: "Stop using useEffect for everything! Here is how to optimize a heavy dashboard to render in under 50ms using composition patterns.",
            tags: ["#ReactJS", "#Performance", "#Frontend"]
        },
        {
            id: 2,
            user: "Sarah Jones",
            role: "Product Designer",
            skill: "Accessibility Audit Walkthrough",
            color: "bg-gradient-to-br from-[#db2777] to-[#e11d48]", // Pink to Rose
            views: "850",
            likes: "95",
            comments: "8",
            description: "Accessibility isn't just about compliance, it's about empathy. Watch how I navigate this fintech app using only a keyboard.",
            tags: ["#A11y", "#Design", "#UX"]
        },
        {
            id: 3,
            user: "Mike Ross",
            role: "Staff Backend Engineer",
            skill: "Database Indexing Strategies",
            color: "bg-gradient-to-br from-[#059669] to-[#0d9488]", // Emerald to Teal
            views: "2.1k",
            likes: "340",
            comments: "42",
            description: "B-Tree vs Hash Indexes? When to use which? Let's dive deep into Postgres internals for a minute to understand the trade-offs.",
            tags: ["#Database", "#Backend", "#SystemDesign"]
        },
    ];

    const [isVisible, setIsVisible] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);

    const [selectedPost, setSelectedPost] = useState(null);
    const [commentInput, setCommentInput] = useState("");

    // Mock comments data (could be part of post object in real app)
    const mockComments = [
        { id: 1, user: "David Kim", text: "This is exactly what I needed! Thanks for sharing.", time: "2h ago", avatar: "DK" },
        { id: 2, user: "Emily Wang", text: "Could you elaborate more on the second point?", time: "5h ago", avatar: "EW" },
        { id: 3, user: "James Wilson", text: "Great content as always 🔥", time: "1d ago", avatar: "JW" },
    ];

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            if (currentScrollY > lastScrollY && currentScrollY > 100) {
                // Scrolling down & past threshold -> Hide
                setIsVisible(false);
            } else {
                // Scrolling up -> Show
                setIsVisible(true);
            }
            setLastScrollY(currentScrollY);
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, [lastScrollY]);

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
            <Navbar className={`fixed top-0 w-full z-50 transition-transform duration-300 ${isVisible ? 'translate-y-0' : '-translate-y-full'}`} />

            <div className="max-w-7xl mx-auto px-4 pt-24 pb-8">
                {/* Search Bar */}
                <div className="mb-8 flex justify-center">
                    <div className="relative w-full max-w-2xl">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            placeholder="explore people's skill"
                            className="block w-full pl-10 pr-3 py-4 border border-gray-200 rounded-full leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 sm:text-sm shadow-sm"
                        />
                    </div>
                </div>

                {/* Grid Feed */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {posts.map((post) => (
                        <div
                            key={post.id}
                            onClick={() => setSelectedPost(post)}
                            className="relative aspect-[3/4] bg-gray-900 rounded-2xl overflow-hidden shadow-lg group cursor-pointer hover:scale-[1.02] transition-transform duration-200"
                        >
                            {/* Video Background Placeholder */}
                            <div className={`absolute inset-0 ${post.color} flex items-center justify-center`}>
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                            </div>

                            {/* Content Overlay */}
                            <div className="absolute inset-0 flex flex-col justify-end p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="w-8 h-8 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white font-bold text-xs border border-white/20">
                                        {post.user.charAt(0)}
                                    </div>
                                    <span className="text-white text-sm font-medium drop-shadow-md">{post.user}</span>
                                </div>

                                <h3 className="text-white text-lg font-bold leading-tight mb-2 drop-shadow-md line-clamp-2">
                                    {post.skill}
                                </h3>

                                <div className="flex flex-wrap gap-1 mb-3">
                                    {post.tags.slice(0, 2).map(tag => (
                                        <span key={tag} className="bg-white/20 backdrop-blur-md px-2 py-0.5 rounded text-[10px] text-white font-medium">
                                            {tag}
                                        </span>
                                    ))}
                                </div>

                                <div className="flex items-center gap-4 text-white/80 text-xs">
                                    <div className="flex items-center gap-1">
                                        <Heart size={14} /> {post.likes}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <MessageCircle size={14} /> {post.comments}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Play size={14} /> {post.views}
                                    </div>
                                </div>
                            </div>

                            {/* Hover Overlay for more actions */}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <button className="bg-white/20 backdrop-blur-md p-3 rounded-full text-white hover:bg-white/30 transition-colors">
                                    <Play size={32} fill="currentColor" />
                                </button>
                            </div>
                        </div>
                    ))}
                    {/* Duplicate posts for demo purposes */}
                    {[...posts, ...posts, ...posts].map((post, index) => (
                        <div
                            key={`${post.id}-duplicate-${index}`}
                            onClick={() => setSelectedPost(post)}
                            className="relative aspect-[3/4] bg-gray-900 rounded-2xl overflow-hidden shadow-lg group cursor-pointer hover:scale-[1.02] transition-transform duration-200"
                        >
                            <div className={`absolute inset-0 ${post.color} flex items-center justify-center`}>
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                            </div>
                            <div className="absolute inset-0 flex flex-col justify-end p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="w-8 h-8 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white font-bold text-xs border border-white/20">
                                        {post.user.charAt(0)}
                                    </div>
                                    <span className="text-white text-sm font-medium drop-shadow-md">{post.user}</span>
                                </div>
                                <h3 className="text-white text-lg font-bold leading-tight mb-2 drop-shadow-md line-clamp-2">
                                    {post.skill}
                                </h3>
                                <div className="flex flex-wrap gap-1 mb-3">
                                    {post.tags.slice(0, 2).map(tag => (
                                        <span key={tag} className="bg-white/20 backdrop-blur-md px-2 py-0.5 rounded text-[10px] text-white font-medium">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                                <div className="flex items-center gap-4 text-white/80 text-xs">
                                    <div className="flex items-center gap-1">
                                        <Heart size={14} /> {post.likes}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <MessageCircle size={14} /> {post.comments}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Play size={14} /> {post.views}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Video Detail Modal */}
            <AnimatePresence>
                {selectedPost && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedPost(null)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-6xl h-[85vh] bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row z-[101]"
                        >
                            {/* Close Button */}
                            <button
                                onClick={() => setSelectedPost(null)}
                                className="absolute top-4 right-4 z-50 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors md:top-4 md:left-4 md:right-auto"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>

                            {/* Left Side: Video Player */}
                            <div className={`w-full md:w-[65%] h-full ${selectedPost.color} relative flex items-center justify-center bg-gray-900`}>
                                <div className="text-white text-center">
                                    <motion.div
                                        initial={{ scale: 0.8, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse" }}
                                        className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center ring-1 ring-white/50 shadow-2xl mx-auto mb-4"
                                    >
                                        <Play size={40} className="text-white fill-white ml-2" />
                                    </motion.div>
                                    <p className="font-bold text-xl opacity-80">Video Player Placeholder</p>
                                </div>
                                <div className="absolute bottom-8 left-8 right-8">
                                    <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20">
                                        <h2 className="text-2xl font-bold text-white mb-2">{selectedPost.skill}</h2>
                                        <p className="text-gray-200">{selectedPost.description}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Right Side: Details & Comments */}
                            <div className="w-full md:w-[35%] h-full flex flex-col bg-white">
                                {/* Header */}
                                <div className="p-6 border-b border-gray-100">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold text-lg">
                                                {selectedPost.user.charAt(0)}
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-gray-900">{selectedPost.user}</h3>
                                                <p className="text-xs text-gray-500">{selectedPost.role}</p>
                                            </div>
                                        </div>
                                        <button className="px-4 py-1.5 bg-black text-white text-sm font-semibold rounded-full hover:bg-gray-800 transition-colors">
                                            Follow
                                        </button>
                                    </div>
                                    <div className="flex gap-4 mt-6 text-sm text-gray-600">
                                        <div className="flex items-center gap-1">
                                            <Heart size={18} className="text-red-500" />
                                            <span className="font-bold text-gray-900">{selectedPost.likes}</span> likes
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Play size={18} className="text-gray-500" />
                                            <span className="font-bold text-gray-900">{selectedPost.views}</span> views
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Share2 size={18} className="text-gray-500" />
                                            <span className="font-bold text-gray-900">Share</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Comments List */}
                                <div className="flex-grow overflow-y-auto p-6 space-y-6">
                                    <h4 className="font-bold text-gray-900 mb-4">Comments ({mockComments.length})</h4>
                                    {mockComments.map(comment => (
                                        <div key={comment.id} className="flex gap-3">
                                            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-500 shrink-0">
                                                {comment.avatar}
                                            </div>
                                            <div>
                                                <div className="flex items-baseline gap-2">
                                                    <span className="text-sm font-bold text-gray-900">{comment.user}</span>
                                                    <span className="text-xs text-gray-400">{comment.time}</span>
                                                </div>
                                                <p className="text-sm text-gray-600 mt-0.5 leading-relaxed">{comment.text}</p>
                                                <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                                                    <button className="hover:text-gray-600">Reply</button>
                                                    <button className="hover:text-red-500 flex items-center gap-1">
                                                        <Heart size={10} /> Like
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Comment Input */}
                                <div className="p-4 border-t border-gray-100 bg-gray-50">
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="text"
                                            value={commentInput}
                                            onChange={(e) => setCommentInput(e.target.value)}
                                            placeholder="Add a comment..."
                                            className="flex-grow px-4 py-2.5 bg-white border border-gray-200 rounded-full focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 text-sm"
                                        />
                                        <button className={`p-2 rounded-full transition-colors ${commentInput.trim() ? 'text-purple-600 hover:bg-purple-50' : 'text-gray-400 cursor-not-allowed'}`}>
                                            <ArrowRight size={20} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SkillFeed;
