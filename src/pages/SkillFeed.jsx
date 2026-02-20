import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Share2, Bookmark, UserPlus, Volume2, VolumeX, Play, MoreHorizontal, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const SkillFeed = () => {
    const [muted, setMuted] = useState(true);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchPosts = async () => {
            try {
                const data = await api.posts.getAll();
                if (Array.isArray(data)) {
                    // Filter out invalid posts and ensure user_id exists
                    const validPosts = data.filter(p => {
                        if (!p.user_id) {
                            console.warn("Post missing user_id:", p);
                            return false;
                        }
                        return true;
                    });
                    setPosts(validPosts);
                }
            } catch (error) {
                console.error("Failed to fetch posts", error);
            } finally {
                setLoading(false);
            }
        };

        fetchPosts();
    }, []);

    const [isVisible, setIsVisible] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);

    const [selectedPost, setSelectedPost] = useState(null);
    const [commentInput, setCommentInput] = useState("");
    const [comments, setComments] = useState([]);
    const [isFollowing, setIsFollowing] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        const fetchCommentsAndStatus = async () => {
            if (selectedPost) {
                try {
                    // Fetch Comments
                    const commentsData = await api.posts.getComments(selectedPost.id);
                    setComments(commentsData);

                    // Fetch Follow Status
                    if (user && selectedPost.user_id && user.id !== selectedPost.user_id) {
                        const statusData = await api.users.getFollowStatus(selectedPost.user_id, user.id);
                        setIsFollowing(statusData.isFollowing);
                    } else {
                        setIsFollowing(false);
                    }
                } catch (error) {
                    console.error("Failed to fetch details", error);
                }
            }
        };
        fetchCommentsAndStatus();
    }, [selectedPost, user]);

    const handleSubmitComment = async () => {
        if (!commentInput.trim() || !user) return;

        try {
            await api.posts.addComment(selectedPost.id, user.id, commentInput);
            const newComment = {
                id: Date.now(), // Temp ID until refresh
                text: commentInput,
                user: user.full_name || 'You',
                avatar: user.avatar_url,
                time: "Just now"
            };
            setComments([...comments, newComment]);
            setCommentInput("");
        } catch (error) {
            console.error("Failed to add comment", error);
            alert("Failed to post comment");
        }
    };

    const handleFollowToggle = async () => {
        if (!user) return alert("Please login to follow users");
        if (!selectedPost.user_id) return alert("Invalid user");
        if (selectedPost.user_id === user.id) return;

        try {
            if (isFollowing) {
                await api.users.unfollow(selectedPost.user_id, user.id);
                setIsFollowing(false);
            } else {
                await api.users.follow(selectedPost.user_id, user.id);
                setIsFollowing(true);
            }
        } catch (error) {
            console.error("Failed to toggle follow", error);
            alert("Failed to update follow status");
        }
    };

    const navigateToProfile = (userId, e) => {
        if (e) e.stopPropagation();
        if (!userId) {
            console.error("Attempted to navigate to profile with no user ID");
            return;
        }
        console.log("Navigating to profile:", userId);
        navigate(`/profile/${userId}`);
    };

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
                                <div
                                    className="flex items-center gap-2 mb-2 cursor-pointer hover:opacity-80"
                                    onClick={(e) => navigateToProfile(post.user_id, e)}
                                >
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
                                {selectedPost.media_type === 'video' || (selectedPost.media_url && !selectedPost.media_url.endsWith('.webm')) ? (
                                    <video
                                        src={selectedPost.media_url || selectedPost.video_url}
                                        controls
                                        autoPlay
                                        className="w-full h-full object-contain"
                                    />
                                ) : (
                                    /* Audio Placeholder or Audio Player */
                                    <div className="text-white text-center">
                                        <div className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center ring-1 ring-white/50 shadow-2xl mx-auto mb-4">
                                            <Volume2 size={40} className="text-white" />
                                        </div>
                                        <audio src={selectedPost.media_url} controls className="mt-4" />
                                    </div>
                                )}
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
                                            <div
                                                className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold text-lg cursor-pointer"
                                                onClick={() => navigateToProfile(selectedPost.user_id)}
                                            >
                                                {selectedPost.user.charAt(0)}
                                            </div>
                                            <div>
                                                <h3
                                                    className="font-bold text-gray-900 cursor-pointer hover:underline"
                                                    onClick={() => navigateToProfile(selectedPost.user_id)}
                                                >
                                                    {selectedPost.user}
                                                </h3>
                                                <p className="text-xs text-gray-500">{selectedPost.role}</p>
                                            </div>
                                        </div>
                                        {user && user.id !== selectedPost.user_id && (
                                            <button
                                                onClick={handleFollowToggle}
                                                className={`px-4 py-1.5 text-sm font-semibold rounded-full transition-colors ${isFollowing
                                                        ? 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                                                        : 'bg-black text-white hover:bg-gray-800'
                                                    }`}
                                            >
                                                {isFollowing ? 'Following' : 'Follow'}
                                            </button>
                                        )}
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
                                    <h4 className="font-bold text-gray-900 mb-4">Comments ({comments.length})</h4>
                                    {comments.map(comment => (
                                        <div key={comment.id} className="flex gap-3">
                                            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-500 shrink-0 overflow-hidden">
                                                {comment.avatar ? <img src={comment.avatar} alt="u" className="w-full h-full object-cover" /> : comment.user.charAt(0)}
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
                                        <button
                                            onClick={handleSubmitComment}
                                            disabled={!commentInput.trim()}
                                            className={`p-2 rounded-full transition-colors ${commentInput.trim() ? 'text-purple-600 hover:bg-purple-50' : 'text-gray-400 cursor-not-allowed'}`}
                                        >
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
