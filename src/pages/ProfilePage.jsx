
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Video, Mic, Users, UserPlus, Play, Pause, Settings, Plus, X, Trash2, MessageSquare, UploadCloud, Briefcase, Share2, ArrowRight, Eye } from 'lucide-react';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import MediaRecorderModal from '../components/MediaRecorderModal';
import ConfirmModal from '../components/ConfirmModal';
import ConnectionsModal from '../components/ConnectionsModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../supabaseClient';
import { getInitials } from '../utils/avatarUtils';

const ProfilePage = () => {
    const { user, updateUser } = useAuth();
    const { showToast } = useToast();
    const [activeTab, setActiveTab] = useState('videos');
    const [showFab, setShowFab] = useState(false);
    const [profileData, setProfileData] = useState(null);
    const [userPosts, setUserPosts] = useState([]); // State for user posts
    const [loading, setLoading] = useState(true);
    const [isFollowing, setIsFollowing] = useState(false);
    const [isPending, setIsPending] = useState(false);
    const [isOwnProfile, setIsOwnProfile] = useState(false);

    // Connections State
    const [connections, setConnections] = useState({ followers: [], following: [] });
    const [connectionsModal, setConnectionsModal] = useState({ isOpen: false, tab: 'followers' });

    const { username } = useParams();
    const location = useLocation();
    console.log("ProfilePage Params:", { username, userId: user?.id, path: location.pathname });


    // Media Recorder State
    const [isRecorderOpen, setIsRecorderOpen] = useState(false);
    const [recordingMode, setRecordingMode] = useState(null); // 'video' or 'audio'
    const [playingMedia, setPlayingMedia] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState({ open: false, postId: null });


    // Comments State
    const [commentInput, setCommentInput] = useState("");
    const [comments, setComments] = useState([]);

    const navigate = useNavigate();

    useEffect(() => {
        const fetchComments = async () => {
            if (playingMedia && playingMedia.media_type === 'video') {
                try {
                    const commentsData = await api.posts.getComments(playingMedia.id);
                    setComments(commentsData);
                } catch (error) {
                    console.error("Failed to fetch comments", error);
                }
            }
        };
        fetchComments();
    }, [playingMedia]);

    const handleSubmitComment = async () => {
        if (!commentInput.trim() || !user || !playingMedia) return;

        try {
            await api.posts.addComment(playingMedia.id, user.id, commentInput);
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

    // Location feature removed as per request

    const handleShareProfile = async () => {
        const targetUsername = profileData?.username || user?.username || profileData?.id || user?.id;
        if (!targetUsername) return;

        // Ensure we copy the absolute URL to the profile
        const profileLink = `${window.location.origin}/${targetUsername}`;

        fallbackCopyTextToClipboard(profileLink);
    };

    const fallbackCopyTextToClipboard = (text) => {
        navigator.clipboard.writeText(text).then(() => {
            showToast("Profile link copied to clipboard!", "success");
        }).catch((err) => {
            console.error('Could not copy text: ', err);
            showToast("Failed to copy link", "error");
        });
    };

    const handleOpenRecorder = (mode) => {
        setRecordingMode(mode);
        setIsRecorderOpen(true);
        setShowFab(false);
    };

    const handleFollowToggle = async () => {
        if (!user) return showToast("Please login to follow users", "error");
        if (isOwnProfile) return showToast("You cannot follow yourself", "info");

        try {
            if (isFollowing || isPending) {
                await api.users.unfollow(profileData.id, user.id);
                setIsFollowing(false);
                setIsPending(false);
                if (isFollowing) {
                    setProfileData(prev => ({ ...prev, followers_count: Math.max(0, (prev.followers_count || 0) - 1) }));
                }
                showToast("Unfollowed user", "success");
            } else {
                const res = await api.users.follow(profileData.id, user.id);
                // logic based on response
                if (res.message === "Follow request sent") {
                    setIsPending(true);
                    showToast("Follow request sent", "info");
                } else {
                    setIsFollowing(true);
                    setProfileData(prev => ({ ...prev, followers_count: (prev.followers_count || 0) + 1 }));
                    showToast("Followed user", "success");
                }
            }
        } catch (error) {
            console.error("Failed to toggle follow", error);
            showToast("Failed to toggle follow", "error");
        }
    };

    const handleSaveMedia = async (blob, previewUrl, metadata = null) => {
        try {
            const type = metadata?.mediaType || recordingMode || (blob.type.startsWith('video/') ? 'video' : 'audio');
            // 1. Upload to Supabase Storage
            // Clean the extension (e.g., from 'video/webm;codecs=vp8,opus' to 'webm')
            const cleanExtMatch = blob.type.match(/\/([a-zA-Z0-9]+)/);
            const fileExt = cleanExtMatch ? cleanExtMatch[1] : 'webm';
            const fileName = `media_${Date.now()}.${fileExt}`;

            // Upload
            const { data, error: uploadError } = await supabase.storage
                .from('media')
                .upload(fileName, blob, {
                    cacheControl: '3600',
                    upsert: false,
                    contentType: blob.type
                });

            if (uploadError) throw uploadError;

            // 2. Get Public URL
            const { data: { publicUrl } } = supabase.storage
                .from('media')
                .getPublicUrl(fileName);

            const newPost = {
                userId: user.id,
                title: metadata?.title || `My New ${type === 'video' ? 'Video' : 'Audio'}`,
                description: metadata?.description || (type === 'video' ? 'Uploaded via Spotlight' : 'audio_only'),
                skillCategory: metadata?.skillTag || 'General',
                tags: metadata?.skillTag ? metadata.skillTag.split('/').map(t => t.trim()).filter(Boolean) : [],
                mediaType: type,
                mediaUrl: publicUrl,
                location: metadata?.location || profileData?.location,
                duration: metadata?.duration || null,
                fileSize: metadata?.fileSize || blob.size
            };

            await api.posts.create(newPost);

            // Refresh posts
            const posts = await api.posts.getUserPosts(user.id);
            setUserPosts(posts);

            showToast(`${type === 'video' ? 'Video' : 'Audio'} uploaded and posted successfully!`, "success");
        } catch (error) {
            console.error("Failed to post media", error);
            showToast(`Failed to save post: ${error.message || JSON.stringify(error)} `, "error");
        }
    };


    const handleDeletePost = async (postId, e) => {
        if (e) e.stopPropagation();
        setDeleteConfirm({ open: true, postId });
    };

    const confirmDeletePost = async () => {
        const postId = deleteConfirm.postId;
        if (!postId) return;
        try {
            const postToDelete = userPosts.find(p => p.id === postId);
            await api.posts.delete(postId, user.id);
            setUserPosts(prev => prev.filter(p => p.id !== postId));

            setDeleteConfirm({ open: false, postId: null });
            showToast("Post deleted successfully", "success");
        } catch (error) {
            console.error("Failed to delete post", error);
            showToast(`Failed to delete post: ${error.message}`, "error");
        }
    };

    useEffect(() => {
        const fetchProfile = async () => {
            setLoading(true);

            try {
                let targetUserId = null;

                // If username is provided in URL, we need to fetch the user profile by username first
                if (username) {
                    const userData = await api.users.getProfileByUsername(username);
                    if (userData) {
                        targetUserId = userData.id;
                        setProfileData(userData);
                        setIsOwnProfile(user?.id === targetUserId);
                    } else {
                        // User not found
                        setLoading(false);
                        return;
                    }
                } else {
                    // It's the current user's own profile (/profile route)
                    targetUserId = user?.id;
                    if (targetUserId) {
                        const data = await api.users.getProfile(targetUserId);
                        setProfileData(data);
                        setIsOwnProfile(true);
                    }
                }

                if (targetUserId) {
                    // Check follow status if viewing someone else
                    if (user && user.id !== targetUserId) {
                        const status = await api.users.getFollowStatus(targetUserId, user.id);
                        setIsFollowing(status.isFollowing);
                        setIsPending(status.status === 'pending');
                    }

                    // Fetch Posts for this user
                    const posts = await api.posts.getUserPosts(targetUserId);
                    setUserPosts(posts);

                    // Fetch Connections
                    try {
                        const connectionsData = await api.users.getConnections(targetUserId);
                        // The endpoint now returns { followers: [], following: [] }
                        setConnections({
                            followers: connectionsData.followers || [],
                            following: connectionsData.following || []
                        });
                    } catch (error) {
                        console.error("Failed to fetch connections", error);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch profile/posts", error);
                // If fetching specific user fails, fallback to guest
                if (!username) setProfileData(user);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [user, username]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    // Default data if profileData is still null (e.g. error or guest)
    const displayData = profileData || {
        full_name: 'Guest User',
        headline: 'Welcome to Spotlight',
        followers_count: 0,
        following_count: 0,
        posts_count: 0,
        avatar_url: null
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans pb-24 md:pb-20">
            <Navbar />

            <div className="container mx-auto px-4 pt-24 md:pt-32 max-w-6xl">
                {/* Profile Header */}
                <div className="bg-white rounded-[2rem] p-6 md:p-8 lg:p-10 shadow-sm border border-gray-100 mb-8 md:mb-12 relative overflow-hidden">
                    <div className="flex flex-col md:flex-row gap-6 md:gap-8 lg:gap-10 items-center md:items-start text-center md:text-left">
                        {/* Left Column: Image & Badges */}
                        <div className="flex flex-col gap-4 md:gap-6 flex-shrink-0 w-full md:w-auto items-center">
                            <div className="relative">
                                <div className="w-32 h-32 md:w-40 md:h-40 rounded-3xl overflow-hidden border-4 border-white shadow-lg relative z-10 bg-purple-100 flex items-center justify-center text-4xl md:text-5xl font-bold text-purple-600">
                                    {displayData.avatar_url ? (
                                        <img
                                            src={displayData.avatar_url}
                                            alt="Profile"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        getInitials(displayData)
                                    )}
                                </div>
                            </div>

                            {/* Share Button Under Avatar */}
                            <Button
                                variant="outline"
                                className="!border-gray-200 !text-purple-600 hover:bg-gray-50 px-4 py-2 mt-4 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 w-full"
                                onClick={handleShareProfile}
                                title="Share Profile"
                            >
                                <Share2 size={18} />
                                <span>Share</span>
                            </Button>
                        </div>
                        <div className="flex-grow pt-2 w-full">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">{displayData.full_name}</h1>
                                <div className="flex flex-row flex-wrap justify-center sm:justify-end gap-2 w-full sm:w-auto">
                                    {!isOwnProfile && (
                                        <>
                                            <Button
                                                className={`hover:opacity-90 px-4 sm:px-6 py-2 rounded-xl font-bold shadow-md transition-all flex-1 sm:flex-none text-sm md:text-base ${isFollowing ? 'bg-gray-100 text-gray-800' : 'bg-purple-600 text-white'}`}
                                                onClick={handleFollowToggle}
                                            >
                                                <span>
                                                    {isFollowing ? 'Following' : isPending ? 'Request Sent' : 'Follow'}
                                                </span>
                                            </Button>
                                            <Button
                                                variant="outline"
                                                className="!border-gray-200 !text-purple-600 hover:bg-gray-50 px-4 sm:px-6 py-2 rounded-xl font-bold transition-colors flex-1 sm:flex-none text-sm md:text-base"
                                                onClick={() => {
                                                    navigate('/messages', { state: { createChatWith: displayData.id } });
                                                }}
                                            >
                                                Message
                                            </Button>
                                        </>
                                    )}
                                    {isOwnProfile && (
                                        <Button
                                            variant="outline"
                                            className="!border-gray-200 !text-purple-600 hover:bg-gray-50 p-2 rounded-xl transition-colors sm:flex-none"
                                            onClick={() => navigate('/settings')}
                                        >
                                            <Settings size={20} />
                                        </Button>
                                    )}
                                </div>
                            </div>

                            <p className="text-purple-600 font-bold text-lg md:text-xl mb-4">{displayData.headline || 'No Headline'}</p>

                            <div className="flex items-center justify-center md:justify-start gap-2 text-gray-500 mb-6 md:mb-8">
                                <span className="text-lg">📍</span>
                                <span>{displayData.location || 'Unknown Location'}</span>
                            </div>

                            <div className="flex justify-center md:justify-start gap-8 md:gap-12 mb-8 border-b border-gray-100 pb-8 w-full">
                                <div
                                    className="text-center md:text-left cursor-pointer hover:opacity-80 transition-opacity"
                                    onClick={() => setConnectionsModal({ isOpen: true, tab: 'followers' })}
                                >
                                    <div className="font-bold text-xl md:text-2xl text-gray-900">{displayData.followers_count || 0}</div>
                                    <div className="text-xs text-purple-600 font-bold tracking-wider mt-1 hover:underline">Followers</div>
                                </div>
                                <div
                                    className="text-center md:text-left cursor-pointer hover:opacity-80 transition-opacity"
                                    onClick={() => setConnectionsModal({ isOpen: true, tab: 'following' })}
                                >
                                    <div className="font-bold text-xl md:text-2xl text-gray-900">{displayData.following_count || 0}</div>
                                    <div className="text-xs text-purple-600 font-bold tracking-wider mt-1 hover:underline">Following</div>
                                </div>
                            </div>
                            <div className="bg-gray-50/50 p-6 md:p-8 rounded-2xl mb-8">
                                <p className="text-gray-700 leading-relaxed text-sm md:text-base text-justify whitespace-pre-line">
                                    {displayData.bio || "No bio available."}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Navigation Tabs */}
                <div className="flex justify-center mb-8 md:mb-12 overflow-x-auto no-scrollbar">
                    <div className="bg-white p-1.5 rounded-full shadow-sm border border-gray-100 inline-flex min-w-max">
                        {[
                            { id: 'videos', label: 'Videos', icon: Video },
                            { id: 'audio', label: 'Audios', icon: Mic },
                            { id: 'experience', label: 'Experience', icon: Briefcase },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-6 md:px-8 py-2 md:py-3 rounded-full transition-all text-sm font-bold ${activeTab === tab.id
                                    ? 'bg-purple-50 text-purple-600'
                                    : 'text-gray-500 hover:text-gray-900'
                                    }`}
                            >
                                <tab.icon size={18} />
                                <span>{tab.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content Area */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        {/* VIDEOS TAB */}
                        {activeTab === 'videos' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                                {Array.isArray(userPosts) && userPosts.filter(p => p.media_type !== 'audio').length > 0 ? (
                                    userPosts.filter(p => p.media_type !== 'audio').map((video) => (
                                        <div
                                            key={video.id}
                                            onClick={() => {
                                                const isOwnProfile = user && profileData && user.id === profileData.id;
                                                const updatedVideo = {
                                                    ...video,
                                                    views_count: isOwnProfile ? video.views_count : (video.views_count || 0) + 1
                                                };
                                                setPlayingMedia(updatedVideo);
                                                
                                                if (!isOwnProfile) {
                                                    setUserPosts(prev => prev.map(p => p.id === video.id ? updatedVideo : p));
                                                }

                                                api.posts.incrementViews(video.id, user?.id).catch(err => console.error('Failed to increment views', err));
                                            }}
                                            className="group relative aspect-[3/4] rounded-3xl overflow-hidden cursor-pointer shadow-md hover:shadow-xl transition-all hover:-translate-y-1"
                                        >
                                            <div className="absolute inset-0 flex items-center justify-center z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center">
                                                    <Play size={32} className="text-white fill-white ml-1" />
                                                </div>
                                            </div>
                                            {video.media_url || video.video_url ? (
                                                <video
                                                    src={`${video.media_url || video.video_url}#t=0.001`}
                                                    muted
                                                    loop
                                                    preload="metadata"
                                                    onMouseEnter={e => { e.target.play(); }}
                                                    onMouseLeave={e => { e.target.pause(); e.target.currentTime = 0; }}
                                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-gray-900 flex items-center justify-center">
                                                    <Video size={48} className="text-white/20" />
                                                </div>
                                            )}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-90"></div>

                                            {/* Delete Button */}
                                            <button
                                                onClick={(e) => handleDeletePost(video.id, e)}
                                                className="absolute top-3 right-3 p-2 bg-black/40 hover:bg-red-500 backdrop-blur-md rounded-full text-white/70 hover:text-white transition-all z-30 opacity-0 group-hover:opacity-100"
                                                title="Delete Video"
                                            >
                                                <Trash2 size={16} />
                                            </button>

                                            <div className="absolute bottom-4 left-4 right-4">
                                                {video.skill_category && (
                                                    <div className="bg-purple-600 inline-block px-3 py-1 rounded-full text-[11px] font-bold text-white mb-2 tracking-wider shadow-lg">
                                                        {video.skill_category}
                                                    </div>
                                                )}

                                                <div className="flex items-center gap-4 text-white/90 text-xs font-bold">
                                                    <div className="flex items-center gap-1.5">
                                                        <MessageSquare size={14} className="fill-white/20" />
                                                        <span>{video.comments_count || 0}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5">
                                                        <Play size={14} className="fill-white/20" />
                                                        <span>{video.views_count || 0}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-span-full text-center py-12 text-gray-400 border-2 border-dashed border-gray-100 rounded-[2rem]">
                                        <Video className="mx-auto mb-3 opacity-20" size={48} />
                                        <p>No videos posted yet.</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* VOICE TAB */}
                        {activeTab === 'audio' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                                {Array.isArray(userPosts) && userPosts.filter(p => p.media_type === 'audio').length > 0 ? (
                                    userPosts.filter(p => p.media_type === 'audio').map((item) => (
                                        <div
                                            key={item.id}
                                            onClick={() => {
                                                const isOwnProfile = user && profileData && user.id === profileData.id;
                                                const updatedAudio = {
                                                    ...item,
                                                    views_count: isOwnProfile ? item.views_count : (item.views_count || 0) + 1
                                                };
                                                setPlayingMedia(updatedAudio);
                                                
                                                if (!isOwnProfile) {
                                                    setUserPosts(prev => prev.map(p => p.id === item.id ? updatedAudio : p));
                                                }

                                                api.posts.incrementViews(item.id, user?.id).catch(err => console.error('Failed to increment views', err));
                                            }}
                                            className="bg-white p-5 md:p-6 rounded-[2rem] shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer group relative"
                                        >
                                            {/* Delete Button */}
                                            <button
                                                onClick={(e) => handleDeletePost(item.id, e)}
                                                className="absolute top-4 right-4 p-2 hover:bg-red-50 rounded-full text-gray-300 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100 z-10"
                                                title="Delete Audio"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                            <div className="flex gap-4 md:gap-5 items-start mb-6">
                                                <div className="w-14 h-14 md:w-16 md:h-16 bg-purple-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-purple-200 group-hover:scale-105 transition-transform">
                                                    <Play size={24} className="text-white fill-white ml-1" />
                                                </div>
                                                <div>
                                                    <div className="bg-black text-white text-[10px] font-bold px-2 py-0.5 rounded-full inline-block mb-2 tracking-wider">
                                                        {item.skill_category}
                                                    </div>
                                                    <h3 className="font-bold text-base md:text-lg text-gray-900 leading-tight group-hover:text-purple-600 transition-colors">
                                                        {item.title}
                                                    </h3>
                                                    <p className="text-xs text-gray-400 font-bold mt-1 tracking-wide">
                                                        {new Date(item.created_at).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Waveform Visualization */}
                                            <div className="flex gap-1 items-end h-8 justify-between opacity-50 group-hover:opacity-80 transition-opacity">
                                                {[...Array(20)].map((_, i) => (
                                                    <div
                                                        key={i}
                                                        className="w-1 md:w-1.5 bg-gray-300 rounded-full group-hover:bg-purple-300 transition-colors"
                                                        style={{ height: `${Math.max(20, Math.random() * 100)}% ` }}
                                                    ></div>
                                                ))}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-span-full text-center py-12 text-gray-400 border-2 border-dashed border-gray-100 rounded-[2rem]">
                                        <Mic className="mx-auto mb-3 opacity-20" size={48} />
                                        <p>No audio clips posted yet.</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* EXPERIENCE TAB */}
                        {activeTab === 'experience' && (
                            <div className="max-w-4xl mx-auto space-y-6 md:space-y-8">
                                {/* Career Summary */}
                                <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-sm border border-gray-100">
                                    <div className="flex items-center gap-3 mb-8 justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-1 bg-purple-600 rounded-full"></div>
                                            <h3 className="text-lg font-bold tracking-wider text-gray-900">Career Summary</h3>
                                        </div>
                                        <Button variant="ghost" className="text-purple-600 text-sm font-bold" onClick={() => navigate('/settings')}>
                                            Edit
                                        </Button>
                                    </div>

                                    <div className="relative border-l-2 border-purple-100 ml-3 space-y-12 pl-6 md:pl-8 py-2">
                                        {(displayData.experience && displayData.experience.length > 0) ? (
                                            displayData.experience.map((job, index) => {
                                                const monthNames = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                                                const startDate = job.start_month ? `${monthNames[parseInt(job.start_month)] || ''} ${job.start_year || ''}`.trim() : (job.date || '');
                                                const endDate = job.end_month ? `${monthNames[parseInt(job.end_month)] || ''} ${job.end_year || ''}`.trim() : '';
                                                const dateDisplay = startDate + (endDate ? ` — ${endDate}` : startDate ? ' — Present' : '');

                                                return (
                                                    <div key={index} className="relative">
                                                        <div className={`absolute -left-[33px] md:-left-[41px] top-1 w-5 h-5 rounded-full border-4 border-white shadow-sm ${index === 0 ? 'bg-purple-600 ring-4 ring-purple-100' : 'bg-gray-200'}`}></div>

                                                        <div className="flex flex-col mb-1 relative z-10">
                                                            <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase w-max mb-1.5 ${index === 0 ? 'bg-purple-100 text-purple-600' : 'bg-orange-100 text-orange-600'}`}>
                                                                {job.company}
                                                            </span>
                                                            <div className="flex flex-wrap items-center gap-2 md:gap-3 mt-1">
                                                                <h4 className="text-lg md:text-xl font-bold text-gray-900 leading-tight">{job.title || job.role}</h4>
                                                                {job.location && <span className="text-xs text-gray-500 flex items-center gap-1"><span className="text-[12px] grayscale opacity-80 border-0 m-0 p-0 leading-none">📍</span>{job.location}</span>}
                                                            </div>
                                                        </div>

                                                        {dateDisplay && <p className="text-xs text-gray-400 font-bold tracking-widest uppercase mb-4 mt-2">{dateDisplay}</p>}
                                                        {(job.description || job.desc) && (
                                                            <p className="text-gray-600 leading-relaxed text-base md:text-lg text-justify whitespace-pre-line">
                                                                {job.description || job.desc}
                                                            </p>
                                                        )}
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <div className="text-gray-500 italic flex items-center gap-2">
                                                No experience added.
                                                <button onClick={() => navigate('/settings')} className="text-purple-600 underline font-bold">Add now</button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Education */}
                                <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-sm border border-gray-100">
                                    <div className="flex items-center gap-3 mb-8 justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-1 bg-purple-600 rounded-full"></div>
                                            <h3 className="text-lg font-bold tracking-wider text-gray-900">Education</h3>
                                        </div>
                                        <Button variant="ghost" className="text-purple-600 text-sm font-bold" onClick={() => navigate('/settings')}>
                                            Edit
                                        </Button>
                                    </div>

                                    <div className="relative border-l-2 border-purple-100 ml-3 space-y-12 pl-6 md:pl-8 py-2">
                                        {(displayData.education && displayData.education.length > 0) ? (
                                            displayData.education.map((edu, index) => {
                                                const monthNames = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                                                const startDate = edu.start_month ? `${monthNames[parseInt(edu.start_month)] || ''} ${edu.start_year || ''}`.trim() : '';
                                                const endDate = edu.end_month ? `${monthNames[parseInt(edu.end_month)] || ''} ${edu.end_year || ''}`.trim() : '';
                                                const dateDisplay = startDate + (endDate ? ` — ${endDate}` : startDate ? ' — Present' : '');

                                                return (
                                                    <div key={index} className="relative">
                                                        <div className={`absolute -left-[33px] md:-left-[41px] top-1 w-5 h-5 rounded-full border-4 border-white shadow-sm ${index === 0 ? 'bg-purple-600 ring-4 ring-purple-100' : 'bg-gray-200'}`}></div>

                                                        <div className="flex flex-col mb-1 relative z-10">
                                                            <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase w-max mb-1.5 ${index === 0 ? 'bg-purple-100 text-purple-600' : 'bg-orange-100 text-orange-600'}`}>
                                                                {edu.university}
                                                            </span>
                                                            <div className="flex flex-wrap items-center gap-2 md:gap-3 mt-1">
                                                                <h4 className="text-lg md:text-xl font-bold text-gray-900 leading-tight">{edu.degree}{edu.field_of_study ? ` in ${edu.field_of_study}` : ''}</h4>
                                                            </div>
                                                        </div>

                                                        {dateDisplay && <p className="text-xs text-gray-400 font-bold tracking-widest uppercase mb-4 mt-2">{dateDisplay}</p>}
                                                        {edu.description && (
                                                            <p className="text-gray-600 leading-relaxed text-base md:text-lg text-justify whitespace-pre-line">
                                                                {edu.description}
                                                            </p>
                                                        )}
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <div className="text-gray-500 italic flex items-center gap-2">
                                                No education added.
                                                <button onClick={() => navigate('/settings')} className="text-purple-600 underline font-bold">Add now</button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Floating Action Button (Enhanced) */}
            <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end">
                <AnimatePresence>
                    {showFab && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.8, y: 10 }}
                            className="mb-6 flex flex-col gap-4 items-end"
                        >
                            <Button variant="secondary" onClick={() => handleOpenRecorder('video')} className="group shadow-xl flex items-center gap-3 px-6 py-4 rounded-2xl text-lg font-bold hover:bg-purple-600 hover:text-white transition-colors whitespace-nowrap">
                                <Video size={24} className="text-purple-600 group-hover:text-white transition-colors" /> Create New Video
                            </Button>
                            <Button variant="secondary" onClick={() => handleOpenRecorder('audio')} className="group shadow-xl flex items-center gap-3 px-6 py-4 rounded-2xl text-lg font-bold hover:bg-purple-600 hover:text-white transition-colors whitespace-nowrap">
                                <Mic size={24} className="text-purple-600 group-hover:text-white transition-colors" /> Create New Audio
                            </Button>
                        </motion.div>
                    )}
                </AnimatePresence>

                <button
                    onClick={() => setShowFab(!showFab)}
                    className={`w-20 h-20 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 hover:scale-110 ${showFab ? 'bg-gray-900 rotate-45' : 'bg-purple-600 hover:bg-purple-600 hover:shadow-purple-500/50'} `}
                >
                    {showFab ? <X className="text-white w-10 h-10" /> : <Plus className="text-white w-10 h-10" />}
                </button>
            </div>


            <MediaRecorderModal
                isOpen={isRecorderOpen}
                onClose={() => setIsRecorderOpen(false)}
                mode={recordingMode}
                onSave={handleSaveMedia}
            />

            <ConnectionsModal
                isOpen={connectionsModal.isOpen}
                onClose={() => setConnectionsModal({ ...connectionsModal, isOpen: false })}
                initialTab={connectionsModal.tab}
                followers={connections.followers}
                following={connections.following}
                onNavigateToProfile={(identifier) => {
                    navigate(`/${identifier}`);
                }}
            />

            {/* Media Player Overlay */}
            <AnimatePresence>
                {playingMedia && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setPlayingMedia(null)}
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
                                onClick={() => setPlayingMedia(null)}
                                className="absolute top-4 right-4 z-50 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors md:top-4 md:left-4 md:right-auto"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>

                            {/* Left Side: Video Player */}
                            <div className={`w-full md:w-[60%] lg:w-[65%] h-64 sm:h-96 md:h-full relative flex items-center justify-center bg-gray-900 shrink-0`}>
                                {playingMedia.media_type === 'video' ? (
                                    <video
                                        src={playingMedia.media_url || playingMedia.video_url}
                                        controls
                                        autoPlay
                                        className="w-full h-full object-contain"
                                    />
                                ) : (
                                    /* Audio Placeholder or Audio Player */
                                    <div className="text-white text-center p-8">
                                        <div className="w-20 h-20 md:w-24 md:h-24 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center ring-1 ring-white/50 shadow-2xl mx-auto mb-4">
                                            <Mic size={40} className="text-white" />
                                        </div>
                                        <audio src={playingMedia.media_url || playingMedia.video_url} controls className="mt-4 w-full max-w-[200px] md:max-w-none mx-auto" />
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
                                                className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center font-bold text-lg overflow-hidden border border-purple-200 cursor-pointer hover:opacity-90"
                                                onClick={() => {
                                                    setPlayingMedia(null);
                                                    navigate(`/${playingMedia.username || playingMedia.user_id}`);
                                                }}
                                            >
                                                {playingMedia.avatar || playingMedia.user_avatar ? (
                                                    <img src={playingMedia.avatar || playingMedia.user_avatar} alt="Profile" className="w-full h-full object-cover" />
                                                ) : (
                                                    getInitials({ name: playingMedia.user || playingMedia.full_name || 'User' })
                                                )}
                                            </div>
                                            <div>
                                                <h3
                                                    className="font-bold text-gray-900 cursor-pointer hover:underline"
                                                    onClick={() => {
                                                        setPlayingMedia(null);
                                                        navigate(`/${playingMedia.username || playingMedia.user_id}`);
                                                    }}
                                                >
                                                    {playingMedia.user || playingMedia.full_name}
                                                </h3>
                                                <p className="text-xs text-gray-500">{playingMedia.role}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-4 mt-6 text-sm text-gray-600">
                                        <div className="flex items-center gap-1">
                                            <Eye size={18} className="text-gray-500" />
                                            <span className="font-bold text-gray-900">{playingMedia.views_count || playingMedia.views || 0}</span> views
                                        </div>
                                    </div>
                                </div>

                                {/* Video Info */}
                                <div className="p-5 border-b border-gray-100 bg-gray-50/50 shrink-0">
                                    <h2 className="text-lg font-bold text-gray-900 mb-1.5">{playingMedia.skill_category || playingMedia.skill}</h2>
                                    <p className="text-gray-600 text-sm leading-relaxed max-h-24 overflow-y-auto custom-scrollbar">{playingMedia.description}</p>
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
                message="This will permanently remove the video from your profile and the explore feed. This action cannot be undone."
                confirmText="Yes, Delete"
                cancelText="No, Keep it"
            />
        </div>
    );
};

export default ProfilePage;
