
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Video, Mic, Users, Play, Pause, Settings, Plus, X, Trash2, MessageSquare, UploadCloud } from 'lucide-react';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import MediaRecorderModal from '../components/MediaRecorderModal';
import ConfirmModal from '../components/ConfirmModal';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabaseClient';
import { getInitials } from '../utils/avatarUtils';

const ProfilePage = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('videos');
    const [showFab, setShowFab] = useState(false);
    const [profileData, setProfileData] = useState(null);
    const [userPosts, setUserPosts] = useState([]); // State for user posts
    const [loading, setLoading] = useState(true);
    const [isFollowing, setIsFollowing] = useState(false);
    const [isPending, setIsPending] = useState(false);
    const [isOwnProfile, setIsOwnProfile] = useState(false);

    const { id } = useParams();
    console.log("ProfilePage Params:", { id, userId: user?.id, path: window.location.pathname });


    // Media Recorder State
    const [isRecorderOpen, setIsRecorderOpen] = useState(false);
    const [recordingMode, setRecordingMode] = useState(null); // 'video' or 'audio'
    const [playingMedia, setPlayingMedia] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState({ open: false, postId: null });
    const fileInputRef = React.useRef(null);

    const navigate = useNavigate();
    const { updateUser } = useAuth(); // Needed for location update

    // Location feature removed as per request

    const handleOpenRecorder = (mode) => {
        setRecordingMode(mode);
        setIsRecorderOpen(true);
        setShowFab(false);
    };

    const handleFollowToggle = async () => {
        if (!user) return alert("Please login to follow users");
        if (isOwnProfile) return;

        try {
            if (isFollowing || isPending) {
                await api.users.unfollow(profileData.id, user.id);
                setIsFollowing(false);
                setIsPending(false);
                if (isFollowing) {
                    setProfileData(prev => ({ ...prev, followers_count: Math.max(0, (prev.followers_count || 0) - 1) }));
                }
            } else {
                const res = await api.users.follow(profileData.id, user.id);
                // logic based on response
                if (res.message === "Follow request sent") {
                    setIsPending(true);
                } else {
                    setIsFollowing(true);
                    setProfileData(prev => ({ ...prev, followers_count: (prev.followers_count || 0) + 1 }));
                }
            }
        } catch (error) {
            console.error("Failed to toggle follow", error);
        }
    };

    const handleSaveMedia = async (blob, previewUrl, metadata = null) => {
        try {
            const type = metadata?.mediaType || recordingMode || (blob.type.startsWith('video/') ? 'video' : 'audio');
            // 1. Upload to Supabase Storage
            const fileExt = blob.type.split('/')[1] || 'webm';
            const fileName = `media_${Date.now()}.${fileExt}`;

            // Upload
            const { data, error: uploadError } = await supabase.storage
                .from('media')
                .upload(fileName, blob, {
                    cacheControl: '3600',
                    upsert: false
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

            // Dynamically update UI profile statistics
            setProfileData(prev => prev ? ({
                ...prev,
                videos_count: type === 'video' ? (prev.videos_count || 0) + 1 : (prev.videos_count || 0),
                audios_count: type === 'audio' ? (prev.audios_count || 0) + 1 : (prev.audios_count || 0)
            }) : prev);

            alert(`${type === 'video' ? 'Video' : 'Audio'} uploaded and posted successfully!`);
        } catch (error) {
            console.error("Failed to post media", error);
            alert(`Failed to save post: ${error.message || JSON.stringify(error)} `);
        }
    };

    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        // 1. Size Limit (30MB)
        const maxSize = 30 * 1024 * 1024; // 30MB
        if (file.size > maxSize) {
            alert("File size exceeds 30MB limit.");
            event.target.value = null;
            return;
        }

        const fileType = file.type.startsWith('video/') ? 'video' : 'audio';

        if (fileType === 'video') {
            // 2. Duration Limit (90s)
            const video = document.createElement('video');
            video.preload = 'metadata';
            video.onloadedmetadata = function () {
                window.URL.revokeObjectURL(video.src);
                if (video.duration > 90) {
                    alert("Video duration exceeds 90 seconds limit.");
                    event.target.value = null;
                    return;
                }
                // Validation passed
                handleSaveMedia(file, null, { mediaType: fileType, fileSize: file.size });
                event.target.value = null;
                setShowFab(false);
            }
            video.onerror = function () {
                alert("Invalid video file.");
                event.target.value = null;
            }
            video.src = URL.createObjectURL(file);
        } else {
            // Audio - Assume valid duration (or just check size)
            handleSaveMedia(file, null, { mediaType: fileType, fileSize: file.size });
            event.target.value = null;
            setShowFab(false);
        }
    };

    const triggerFileUpload = () => {
        fileInputRef.current.click();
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

            // Dynamically decrement UI profile statistics
            if (postToDelete) {
                setProfileData(prev => prev ? ({
                    ...prev,
                    videos_count: postToDelete.media_type === 'video' ? Math.max((prev.videos_count || 0) - 1, 0) : (prev.videos_count || 0),
                    audios_count: postToDelete.media_type === 'audio' ? Math.max((prev.audios_count || 0) - 1, 0) : (prev.audios_count || 0)
                }) : prev);
            }

            setDeleteConfirm({ open: false, postId: null });
        } catch (error) {
            console.error("Failed to delete post", error);
            alert(`Failed to delete post: ${error.message}`);
        }
    };

    useEffect(() => {
        const fetchProfile = async () => {
            setLoading(true);
            const targetUserId = id || user?.id; // If param exists use it, else use current user

            if (targetUserId) {
                try {
                    const data = await api.users.getProfile(targetUserId);
                    setProfileData(data);
                    setIsOwnProfile(user?.id === targetUserId);

                    // Check follow status if viewing someone else
                    if (user && user.id !== targetUserId) {
                        const status = await api.users.getFollowStatus(targetUserId, user.id);
                        setIsFollowing(status.isFollowing);
                        setIsPending(status.status === 'pending');
                    }

                    // Fetch Posts for this user
                    const posts = await api.posts.getUserPosts(targetUserId);
                    setUserPosts(posts);

                } catch (error) {
                    console.error("Failed to fetch profile/posts", error);
                    // If fetching specific user fails, redirect or show error?
                    // For now, if no ID param and user fetch fails, show guest
                    if (!id) setProfileData(user);
                } finally {
                    setLoading(false);
                }
            } else {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [user, id]);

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
                <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-sm border border-gray-100 mb-8 md:mb-12 relative overflow-hidden">
                    <div className="flex flex-col lg:flex-row gap-6 md:gap-10 items-center lg:items-start text-center lg:text-left">
                        {/* Left Column: Image & Badges */}
                        <div className="flex flex-col gap-4 md:gap-6 flex-shrink-0 w-full lg:w-auto items-center">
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
                        </div>
                        <div className="flex-grow pt-2 w-full">
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-2">
                                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">{displayData.full_name}</h1>
                                <div className="flex flex-wrap justify-center lg:justify-end gap-3 w-full lg:w-auto">
                                    {/* {!isOwnProfile && ( */}
                                    <Button
                                        className={`${isFollowing ? 'bg-gray-100 text-gray-800' : isPending ? 'bg-yellow-50 text-yellow-700 border border-yellow-200' : 'bg-purple-600 text-white'} hover:opacity-90 px-6 py-2 rounded-xl font-bold shadow-md transition-all flex-1 lg:flex-none`}
                                        onClick={handleFollowToggle}
                                    >
                                        {isFollowing ? 'Following' : isPending ? 'Requested' : 'Follow'}
                                    </Button>
                                    {/* )} */}
                                    <Button
                                        variant="outline"
                                        className="!border-gray-200 !text-purple-600 hover:bg-gray-50 px-6 py-2 rounded-xl font-bold transition-colors flex-1 lg:flex-none"
                                        onClick={() => navigate('/messages')}
                                    >
                                        Message
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="!border-gray-200 !text-purple-600 hover:bg-gray-50 p-2 rounded-xl transition-colors"
                                        onClick={() => navigate('/settings')}
                                    >
                                        <Settings size={20} />
                                    </Button>
                                </div>
                            </div>

                            <p className="text-purple-600 font-bold text-lg md:text-xl mb-4">{displayData.headline || 'No Headline'}</p>

                            <div className="flex items-center justify-center lg:justify-start gap-2 text-gray-500 mb-6 md:mb-8">
                                <MapPin size={18} className="text-pink-500" />
                                <span>{displayData.location || 'Unknown Location'}</span>
                            </div>

                            <div className="flex justify-center lg:justify-start gap-8 md:gap-12 mb-8 border-b border-gray-100 pb-8 w-full">
                                <div className="text-center lg:text-left">
                                    <div className="font-bold text-xl md:text-2xl text-gray-900">{displayData.videos_count || 0}</div>
                                    <div className="text-xs text-gray-500 font-bold tracking-wider uppercase mt-1">VIDEOS</div>
                                </div>
                                <div className="text-center lg:text-left">
                                    <div className="font-bold text-xl md:text-2xl text-gray-900">{displayData.audios_count || 0}</div>
                                    <div className="text-xs text-gray-500 font-bold tracking-wider uppercase mt-1">AUDIOS</div>
                                </div>
                                <div className="text-center lg:text-left">
                                    <div className="font-bold text-xl md:text-2xl text-gray-900">{displayData.followers_count || 0}</div>
                                    <div className="text-xs text-gray-500 font-bold tracking-wider uppercase mt-1">FOLLOWERS</div>
                                </div>
                                <div className="text-center lg:text-left">
                                    <div className="font-bold text-xl md:text-2xl text-gray-900">{displayData.following_count || 0}</div>
                                    <div className="text-xs text-gray-500 font-bold tracking-wider uppercase mt-1">FOLLOWING</div>
                                </div>
                            </div>

                            <p className="text-gray-600 leading-relaxed max-w-2xl text-base md:text-lg mx-auto lg:mx-0">
                                {displayData.bio || "No bio available."}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Navigation Tabs */}
                <div className="flex justify-center mb-8 md:mb-12 overflow-x-auto no-scrollbar">
                    <div className="bg-white p-1.5 rounded-full shadow-sm border border-gray-100 inline-flex min-w-max">
                        {[
                            { id: 'videos', label: 'videos', icon: Video },
                            { id: 'audio', label: 'voice', icon: Mic },
                            { id: 'skills', label: 'skills', icon: Users },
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
                                <span className="uppercase">{tab.label}</span>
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
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                                {userPosts.filter(p => p.description !== 'audio_only').length > 0 ? (
                                    userPosts.filter(p => p.description !== 'audio_only').map((video) => (
                                        <div
                                            key={video.id}
                                            onClick={() => setPlayingMedia(video)}
                                            className="group relative aspect-[3/4] rounded-3xl overflow-hidden cursor-pointer shadow-md hover:shadow-xl transition-all hover:-translate-y-1"
                                        >
                                            <div className="absolute inset-0 flex items-center justify-center z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center">
                                                    <Play size={32} className="text-white fill-white ml-1" />
                                                </div>
                                            </div>
                                            {video.media_url || video.video_url ? (
                                                <video
                                                    src={video.media_url || video.video_url}
                                                    muted
                                                    loop
                                                    preload="metadata"
                                                    onMouseEnter={e => e.target.play()}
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
                                                <div className="bg-purple-600 inline-block px-3 py-1 rounded-full text-[10px] font-bold text-white mb-3 tracking-wider shadow-lg">
                                                    {video.skill_category}
                                                </div>

                                                <h3 className="text-white font-bold text-sm mb-2 leading-tight">{video.title}</h3>

                                                <div className="flex items-center gap-4 text-white/90 text-xs font-medium">
                                                    <div className="flex items-center gap-1.5">
                                                        <MessageSquare size={14} className="fill-white/20" />
                                                        <span>{video.comments_count}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5">
                                                        <div className="w-4 h-4 rounded-full border border-white/30 flex items-center justify-center">
                                                            <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                                                        </div>
                                                        <span>{video.views_count}</span>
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
                                {userPosts.filter(p => p.description === 'audio_only').length > 0 ? (
                                    userPosts.filter(p => p.description === 'audio_only').map((item) => (
                                        <div
                                            key={item.id}
                                            onClick={() => setPlayingMedia(item)}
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
                                                        VOICE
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

                        {/* SKILLS TAB */}
                        {activeTab === 'skills' && (
                            <div className="max-w-4xl mx-auto space-y-6 md:space-y-8">
                                {/* Skills List */}
                                <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-sm border border-gray-100">
                                    <div className="flex items-center gap-3 mb-6 justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-1 bg-purple-600 rounded-full"></div>
                                            <h3 className="text-lg font-bold tracking-wider uppercase text-gray-900">SKILLS</h3>
                                        </div>
                                        <Button variant="ghost" className="text-purple-600 text-sm font-bold" onClick={() => navigate('/settings')}>
                                            Edit
                                        </Button>
                                    </div>
                                    <div className="flex flex-wrap gap-2 md:gap-3">
                                        {(displayData.skills || []).map((skill, index) => (
                                            <span key={index} className="bg-purple-50 text-purple-700 px-3 py-1.5 md:px-4 md:py-2 rounded-xl text-xs md:text-sm font-bold border border-purple-100">
                                                {skill}
                                            </span>
                                        ))}
                                        {(!displayData.skills || displayData.skills.length === 0) && (
                                            <p className="text-gray-500 italic">No skills added yet.</p>
                                        )}
                                    </div>
                                </div>

                                {/* Career Summary */}
                                <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-sm border border-gray-100">
                                    <div className="flex items-center gap-3 mb-8 justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-1 bg-purple-600 rounded-full"></div>
                                            <h3 className="text-lg font-bold tracking-wider uppercase text-gray-900">CAREER SUMMARY</h3>
                                        </div>
                                        <Button variant="ghost" className="text-purple-600 text-sm font-bold" onClick={() => navigate('/settings')}>
                                            Edit
                                        </Button>
                                    </div>

                                    <div className="relative border-l-2 border-purple-100 ml-3 space-y-12 pl-6 md:pl-8 py-2">
                                        {(displayData.experience && displayData.experience.length > 0) ? (
                                            displayData.experience.map((job, index) => {
                                                const monthNames = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                                                const startDate = job.start_month ? `${monthNames[parseInt(job.start_month)] || ''} ${job.start_year || ''}`.trim() : (job.date || '');
                                                const endDate = job.end_month ? `${monthNames[parseInt(job.end_month)] || ''} ${job.end_year || ''}`.trim() : '';
                                                const dateDisplay = startDate + (endDate ? ` — ${endDate}` : startDate ? ' — Present' : '');

                                                return (
                                                    <div key={index} className="relative">
                                                        <div className={`absolute -left-[33px] md:-left-[41px] top-1 w-5 h-5 rounded-full border-4 border-white shadow-sm ${index === 0 ? 'bg-purple-600 ring-4 ring-purple-100' : 'bg-gray-200'}`}></div>

                                                        <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-2">
                                                            <h4 className="text-lg md:text-xl font-bold text-gray-900">{job.title || job.role}</h4>
                                                            <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase ${index === 0 ? 'bg-purple-100 text-purple-600' : 'bg-orange-100 text-orange-600'}`}>
                                                                {job.company}
                                                            </span>
                                                        </div>

                                                        {job.location && <p className="text-xs text-gray-500 mb-1 flex items-center gap-1"><MapPin size={12} />{job.location}</p>}
                                                        {dateDisplay && <p className="text-xs text-gray-400 font-bold tracking-widest uppercase mb-4">{dateDisplay}</p>}
                                                        {(job.description || job.desc) && (
                                                            <p className="text-gray-600 leading-relaxed text-base md:text-lg">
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
                                            <h3 className="text-lg font-bold tracking-wider uppercase text-gray-900">EDUCATION</h3>
                                        </div>
                                        <Button variant="ghost" className="text-purple-600 text-sm font-bold" onClick={() => navigate('/settings')}>
                                            Edit
                                        </Button>
                                    </div>

                                    <div className="relative border-l-2 border-purple-100 ml-3 space-y-12 pl-6 md:pl-8 py-2">
                                        {(displayData.education && displayData.education.length > 0) ? (
                                            displayData.education.map((edu, index) => {
                                                const monthNames = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
                                                const startDate = edu.start_month ? `${monthNames[parseInt(edu.start_month)] || ''} ${edu.start_year || ''}`.trim() : '';
                                                const endDate = edu.end_month ? `${monthNames[parseInt(edu.end_month)] || ''} ${edu.end_year || ''}`.trim() : '';
                                                const dateDisplay = startDate + (endDate ? ` — ${endDate}` : startDate ? ' — Present' : '');

                                                return (
                                                    <div key={index} className="relative">
                                                        <div className={`absolute -left-[33px] md:-left-[41px] top-1 w-5 h-5 rounded-full border-4 border-white shadow-sm ${index === 0 ? 'bg-purple-600 ring-4 ring-purple-100' : 'bg-gray-200'}`}></div>

                                                        <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-2">
                                                            <h4 className="text-lg md:text-xl font-bold text-gray-900">{edu.university}</h4>
                                                            <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase ${index === 0 ? 'bg-purple-100 text-purple-600' : 'bg-orange-100 text-orange-600'}`}>
                                                                {edu.degree}{edu.field_of_study ? ` in ${edu.field_of_study}` : ''}
                                                            </span>
                                                        </div>

                                                        {dateDisplay && <p className="text-xs text-gray-400 font-bold tracking-widest uppercase mb-4">{dateDisplay}</p>}
                                                        {edu.description && (
                                                            <p className="text-gray-600 leading-relaxed text-base md:text-lg">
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

            {/* Floating Action Button (Preserved) */}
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
                            <Button variant="secondary" onClick={() => handleOpenRecorder('video')} className="shadow-xl flex items-center gap-3 px-6 py-4 rounded-2xl text-lg font-bold hover:bg-purple-50 transition-colors whitespace-nowrap">
                                <Video size={24} className="text-purple-600" /> Record Video
                            </Button>
                            <Button variant="secondary" onClick={() => handleOpenRecorder('audio')} className="shadow-xl flex items-center gap-3 px-6 py-4 rounded-2xl text-lg font-bold hover:bg-purple-50 transition-colors whitespace-nowrap">
                                <Mic size={24} className="text-purple-600" /> Record Voice
                            </Button>
                            <Button variant="secondary" onClick={triggerFileUpload} className="shadow-xl flex items-center gap-3 px-6 py-4 rounded-2xl text-lg font-bold hover:bg-purple-50 transition-colors whitespace-nowrap">
                                <UploadCloud size={24} className="text-purple-600" /> Upload File
                            </Button>
                        </motion.div>
                    )}
                </AnimatePresence>

                <button
                    onClick={() => setShowFab(!showFab)}
                    className={`w-20 h-20 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 hover:scale-110 ${showFab ? 'bg-gray-900 rotate-45' : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:shadow-purple-500/50'} `}
                >
                    {showFab ? <X className="text-white w-10 h-10" /> : <Plus className="text-white w-10 h-10" />}
                </button>
            </div>

            {/* Hidden File Input */}
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="video/*,audio/*"
                onChange={handleFileUpload}
            />

            <MediaRecorderModal
                isOpen={isRecorderOpen}
                onClose={() => setIsRecorderOpen(false)}
                mode={recordingMode}
                onSave={handleSaveMedia}
            />

            {/* Media Player Overlay */}
            <AnimatePresence>
                {playingMedia && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
                        onClick={() => setPlayingMedia(null)}
                    >
                        <div
                            className="relative w-full max-w-4xl max-h-[90vh] flex flex-col items-center justify-center"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                onClick={() => setPlayingMedia(null)}
                                className="absolute -top-12 right-0 text-white hover:text-gray-300 transition-colors"
                            >
                                <X size={32} />
                            </button>

                            {playingMedia.media_type === 'video' || playingMedia.description !== 'audio_only' ? (
                                <video
                                    src={playingMedia.media_url || playingMedia.video_url}
                                    controls
                                    autoPlay
                                    className="w-full h-full max-h-[80vh] rounded-xl shadow-2xl"
                                />
                            ) : (
                                <div className="bg-white p-8 rounded-3xl w-full max-w-md shadow-2xl text-center">
                                    <div className="w-24 h-24 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6 text-purple-600 animate-pulse">
                                        <Mic size={48} />
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">{playingMedia.title}</h3>
                                    <p className="text-gray-500 mb-6 text-sm">{new Date(playingMedia.created_at).toLocaleDateString()}</p>
                                    <audio
                                        src={playingMedia.media_url}
                                        controls
                                        autoPlay
                                        className="w-full"
                                    />
                                </div>
                            )}
                        </div>
                    </motion.div>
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
