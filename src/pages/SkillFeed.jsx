import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Bookmark, UserPlus, Volume2, VolumeX, Play, MoreHorizontal, ArrowRight, Trash2, Eye, X, Tag, FileText } from 'lucide-react';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import ConfirmModal from '../components/ConfirmModal';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import { getInitials } from '../utils/avatarUtils';

const SkillFeed = () => {
    const [muted, setMuted] = useState(true);
    const { showToast } = useToast();
    const [posts, setPosts] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchTags, setSearchTags] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleteConfirm, setDeleteConfirm] = useState({ open: false, postId: null });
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
                        if (p.media_type === 'audio') {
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
    const [isPending, setIsPending] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        const fetchCommentsAndStatus = async () => {
            if (selectedPost) {
                try {
                    // Fetch Comments
                    const commentsData = await api.posts.getComments(selectedPost.id);
                    if (Array.isArray(commentsData)) {
                        setComments(commentsData);
                    } else {
                        console.error("Expected array for comments, got:", commentsData);
                        setComments([]);
                    }

                    // Fetch Follow Status
                    if (user && selectedPost.user_id && user.id !== selectedPost.user_id) {
                        const statusData = await api.users.getFollowStatus(selectedPost.user_id, user.id);
                        setIsFollowing(statusData.isFollowing);
                        setIsPending(statusData.status === 'pending');
                    } else {
                        setIsFollowing(false);
                        setIsPending(false);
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
                user: user.full_name || user.name || 'You',
                userObj: user,
                avatar: user.avatar_url,
                time: "Just now"
            };
            setComments([...comments, newComment]);
            setCommentInput("");
        } catch (error) {
            console.error("Failed to add comment", error);
            showToast("Failed to post comment", "error");
        }
    };

    const handleFollowToggle = async () => {
        if (!user) return showToast("Please login to follow users", "error");
        if (!selectedPost.user_id) return showToast("Invalid user", "error");
        if (selectedPost.user_id === user.id) return;

        try {
            if (isFollowing || isPending) {
                await api.users.unfollow(selectedPost.user_id, user.id);
                setIsFollowing(false);
                setIsPending(false);
            } else {
                const res = await api.users.follow(selectedPost.user_id, user.id);
                if (res && res.message === "Follow request sent") {
                    setIsPending(true);
                    showToast("Follow request sent", "info");
                } else {
                    setIsFollowing(true);
                }
            }
        } catch (error) {
            console.error("Failed to toggle follow", error);
            showToast("Failed to update follow status", "error");
        }
    };

    const navigateToProfile = (userId, e) => {
        if (e) e.stopPropagation();
        if (!userId) {
            console.error("Attempted to navigate to profile with no user ID");
            return;
        }
        console.log("Navigating to profile:", userId);
        navigate(`/${userId}`);
    };

    const handleDeletePost = (postId, e) => {
        if (e) e.stopPropagation();
        setDeleteConfirm({ open: true, postId });
    };

    const confirmDeletePost = async () => {
        const postId = deleteConfirm.postId;
        if (!postId || !user) return;
        try {
            await api.posts.delete(postId, user.id);
            setPosts(prev => prev.filter(p => p.id !== postId));
            setSelectedPost(null);
        } catch (error) {
            console.error("Failed to delete post", error);
            showToast(`Failed to delete post: ${error.message}`, "error");
        }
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

            <div className="max-w-7xl mx-auto px-4 pt-32 md:pt-36 lg:pt-40 pb-8">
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
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && searchQuery.trim() !== '') {
                                    if (!searchTags.includes(searchQuery.trim().toLowerCase())) {
                                        setSearchTags([...searchTags, searchQuery.trim().toLowerCase()]);
                                    }
                                    setSearchQuery('');
                                }
                            }}
                            className="block w-full pl-10 pr-3 py-4 border border-purple-300 rounded-full leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 sm:text-sm shadow-sm transition-all"
                        />
                    </div>
                </div>

                {/* Active Search Tags */}
                {searchTags.length > 0 && (
                    <div className="mb-6 flex flex-wrap gap-2 justify-center max-w-2xl mx-auto pl-4">
                        {searchTags.map((tag, index) => (
                            <div key={index} className="flex items-center gap-1.5 bg-white border border-gray-200 px-3 py-1.5 rounded-full shadow-sm">
                                <span className="text-sm font-medium text-gray-700">{tag}</span>
                                <button
                                    onClick={() => setSearchTags(searchTags.filter(t => t !== tag))}
                                    className="text-gray-400 hover:text-red-500 transition-colors focus:outline-none"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* Grid Feed */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                    {posts.filter(post => {
                        // If no Search Query AND no Search Tags, show everything
                        if (!searchQuery && searchTags.length === 0) return true;

                        // 1. Check if the post matches all confirmed Search Tags
                        const matchesTags = searchTags.every(tag =>
                            post.skill_category?.toLowerCase().includes(tag) ||
                            post.description?.toLowerCase().includes(tag)
                        );

                        // 2. Check if the post matches the current typing query (if any)
                        const matchesQuery = !searchQuery || (
                            post.skill_category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            post.description?.toLowerCase().includes(searchQuery.toLowerCase())
                        );

                        return matchesTags && matchesQuery;
                    }).map((post) => (
                        <div
                            key={post.id}
                            onClick={() => {
                                // Optimistically update count if it's not the user's own post
                                const isOwnPost = user && post.user_id === user.id;
                                const updatedPost = { 
                                    ...post, 
                                    views_count: isOwnPost ? post.views_count : (post.views_count || 0) + 1 
                                };
                                setSelectedPost(updatedPost);
                                
                                // Also update the main array so it sticks when modal is closed
                                if (!isOwnPost) {
                                    setPosts(prev => prev.map(p => p.id === post.id ? updatedPost : p));
                                }

                                // Increment view count in backend
                                api.posts.incrementViews(post.id, user?.id).catch(err => console.error('Failed to increment views', err));
                            }}
                            className="relative aspect-[3/4] bg-gray-900 rounded-2xl overflow-hidden shadow-lg group cursor-pointer hover:scale-[1.02] transition-transform duration-200"
                        >
                            {/* Video/Media Background */}
                            {(post.media_url || post.video_url) && post.media_type === 'video' ? (
                                <video
                                    src={`${post.media_url || post.video_url}#t=0.001`}
                                    muted
                                    loop
                                    preload="metadata"
                                    onMouseEnter={e => { e.target.play(); }}
                                    onMouseLeave={e => { e.target.pause(); e.target.currentTime = 0; }}
                                    className="absolute inset-0 w-full h-full object-cover"
                                />
                            ) : (
                                <div className={`absolute inset-0 bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center`}>
                                    <Volume2 size={48} className="text-white/40" />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

                            {/* Delete Button for own posts */}
                            {user && post.user_id === user.id && (
                                <button
                                    onClick={(e) => handleDeletePost(post.id, e)}
                                    className="absolute top-3 right-3 p-2 bg-black/40 hover:bg-red-500 backdrop-blur-md rounded-full text-white/70 hover:text-white transition-all z-30 opacity-0 group-hover:opacity-100"
                                    title="Delete Post"
                                >
                                    <Trash2 size={16} />
                                </button>
                            )}

                            {/* Content Overlay */}
                            <div className="absolute inset-0 flex flex-col justify-end p-4">
                                {post.skill_category && (
                                    <span className="bg-purple-600 px-3 py-1 rounded-full text-[11px] text-white font-bold mb-2 w-fit shadow-md">
                                        {post.skill_category}
                                    </span>
                                )}

                                <div className="flex items-center gap-4 text-white/80 text-xs font-bold">
                                    <div className="flex items-center gap-1.5">
                                        <MessageCircle size={14} className="fill-white/20" />
                                        <span>{post.comments_count || post.comments || 0}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Eye size={14} className="fill-white/20" />
                                        <span>{post.views_count || post.views || 0}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Hover Overlay */}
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
                            className="relative w-full max-w-6xl h-full md:h-[85vh] bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row z-[101]"
                        >
                            {/* Close Button */}
                            <button
                                onClick={() => setSelectedPost(null)}
                                className="absolute top-4 right-4 z-50 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors md:top-4 md:left-4 md:right-auto"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>

                            <div className={`w-full md:w-[60%] lg:w-[65%] h-64 sm:h-96 md:h-full relative flex items-center justify-center bg-gray-900 shrink-0`}>
                                {selectedPost.media_type === 'video' ? (
                                    <video
                                        src={selectedPost.media_url || selectedPost.video_url}
                                        controls
                                        autoPlay
                                        className="w-full h-full object-contain"
                                    />
                                ) : (
                                    /* Audio Placeholder or Audio Player */
                                    <div className="text-white text-center p-8">
                                        <div className="w-20 h-20 md:w-24 md:h-24 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center ring-1 ring-white/50 shadow-2xl mx-auto mb-4">
                                            <Volume2 size={40} className="text-white" />
                                        </div>
                                        <audio src={selectedPost.media_url || selectedPost.video_url} controls className="mt-4 w-full max-w-[200px] md:max-w-none mx-auto" />
                                    </div>
                                )}
                            </div>

                            {/* Right Side: Details & Comments */}
                            <div className="w-full md:w-[40%] lg:w-[35%] flex-1 h-full min-h-0 flex flex-col bg-white overflow-hidden">
                                {/* Header */}
                                <div className="p-6 border-b border-gray-100">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold text-lg cursor-pointer overflow-hidden border border-purple-200"
                                                onClick={() => navigateToProfile(selectedPost.username || selectedPost.user_id)}
                                            >
                                                {selectedPost.avatar || selectedPost.user_avatar ? (
                                                    <img src={selectedPost.avatar || selectedPost.user_avatar} alt="Profile" className="w-full h-full object-cover" />
                                                ) : (
                                                    getInitials({ name: selectedPost.user })
                                                )}
                                            </div>
                                            <div>
                                                <h3
                                                    className="font-bold text-gray-900 cursor-pointer hover:underline"
                                                    onClick={() => navigateToProfile(selectedPost.username || selectedPost.user_id)}
                                                >
                                                    {selectedPost.user}
                                                </h3>
                                                <p className="text-xs text-gray-500">@{selectedPost.username}</p>
                                            </div>
                                        </div>
                                        {user && user.id !== selectedPost.user_id && (
                                            <button
                                                onClick={handleFollowToggle}
                                                className={`px-4 py-1.5 text-sm font-semibold rounded-full transition-colors ${isFollowing
                                                    ? 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                                                    : 'bg-[var(--primary)] text-white hover:opacity-90'
                                                    }`}
                                            >
                                                {isFollowing ? 'Following' : isPending ? 'Request Sent' : 'Follow'}
                                            </button>
                                        )}
                                    </div>
                                    <div className="flex gap-4 mt-6 text-sm text-gray-600">
                                        <div className="flex items-center gap-1">
                                            <Eye size={18} className="text-gray-500" />
                                            <span className="font-bold text-gray-900">{selectedPost.views_count || selectedPost.views || 0}</span> views
                                        </div>
                                    </div>
                                </div>

                                {/* Video Info */}
                                <div className="p-5 border-b border-gray-100 bg-gray-50/50 shrink-0">
                                    <div className="flex items-center gap-1.5 mb-1.5">
                                        <Tag size={16} className="text-purple-500" />
                                        <span className="text-sm font-bold text-gray-700">Skill Tag</span>
                                    </div>
                                    <h2 className="text-lg font-bold text-gray-900 mb-4">{selectedPost.skill_category || selectedPost.skill}</h2>

                                    <div className="flex items-center gap-1.5 mb-1.5">
                                        <FileText size={16} className="text-green-500" />
                                        <span className="text-sm font-bold text-gray-700">Description</span>
                                    </div>
                                    <p className="text-gray-600 text-sm leading-relaxed max-h-24 overflow-y-auto custom-scrollbar">{selectedPost.description}</p>
                                </div>

                                {/* Comments List */}
                                <div className="flex-grow overflow-y-auto p-6 space-y-6">
                                    <h4 className="font-bold text-gray-900 mb-4">Comments ({comments.length})</h4>
                                    {comments.map(comment => (
                                        <div key={comment.id} className="flex gap-3">
                                            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-500 shrink-0 overflow-hidden">
                                                {comment.avatar ? <img src={comment.avatar} alt="u" className="w-full h-full object-cover" /> : (comment.userObj ? getInitials(comment.userObj) : getInitials({ name: comment.user }))}
                                            </div>
                                            <div>
                                                <div className="flex items-baseline gap-2">
                                                    <span className="text-sm font-bold text-gray-900">{comment.user}</span>
                                                    <span className="text-xs text-gray-400">{comment.time}</span>
                                                </div>
                                                <p className="text-sm text-gray-600 mt-0.5 leading-relaxed">{comment.text}</p>
                                                <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                                                    <button className="hover:text-gray-600">Reply</button>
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

            {/* Delete Confirmation Modal */}
            <ConfirmModal
                isOpen={deleteConfirm.open}
                onClose={() => setDeleteConfirm({ open: false, postId: null })}
                onConfirm={confirmDeletePost}
                title="Delete this post?"
                message="This will permanently remove this video from both the explore feed and your profile. This action cannot be undone."
                confirmText="Yes, Delete"
                cancelText="No, Keep it"
            />
        </div>
    );
};

export default SkillFeed;
