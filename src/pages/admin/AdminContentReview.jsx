import React, { useState, useEffect } from 'react';
import { adminApi } from '../../services/adminApi';
import { useToast } from '../../context/ToastContext';
import { Trash2, AlertTriangle, Play, Calendar, Video, Mic } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AdminContentReview = ({ mediaTypeFilter }) => {
    const [content, setContent] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reviewingMedia, setReviewingMedia] = useState(null);
    const { showToast } = useToast();

    useEffect(() => {
        fetchContent();
    }, [mediaTypeFilter]);

    const fetchContent = async () => {
        try {
            setLoading(true);
            const res = await adminApi.getAllContent();
            if (res.success) {
                // Filter by video or audio
                const filtered = res.data.filter(item => {
                    const isVideo = item.media_type === 'video' || (item.media_url && !item.media_url.endsWith('.webm'));
                    if (mediaTypeFilter === 'video') return isVideo;
                    if (mediaTypeFilter === 'audio') return !isVideo;
                    return true;
                });
                setContent(filtered);
            }
        } catch (error) {
            showToast("Failed to fetch content: " + error.message, "error");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to permanently delete this content?")) return;

        try {
            const res = await adminApi.deleteContent(id);
            if (res.success) {
                showToast("Content deleted securely.", "success");
                setContent(prev => prev.filter(c => c.id !== id));
                if (reviewingMedia?.id === id) setReviewingMedia(null);
            }
        } catch (error) {
            showToast("Failed to delete content: " + error.message, "error");
        }
    };

    const handleFlag = async (id) => {
        try {
            const res = await adminApi.flagContent(id);
            if (res.success) {
                showToast(res.message, "info");
                // Local optimistic UI update for flagging
                setContent(prev => prev.map(c => c.id === id ? { ...c, is_flagged: true } : c));
            }
        } catch (error) {
            showToast("Failed to flag content", "error");
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
            </div>
        );
    }

    return (
        <div className="pb-12">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 capitalize">{mediaTypeFilter} Review</h1>
                <p className="text-gray-500 mt-1">Monitor, flag, or remove posted {mediaTypeFilter}s to ensure platform safety.</p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 text-sm">
                                <th className="p-4 font-medium">Content</th>
                                <th className="p-4 font-medium">Creator</th>
                                <th className="p-4 font-medium hidden md:table-cell">Posted</th>
                                <th className="p-4 font-medium hidden lg:table-cell">Status</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {content.map((item) => (
                                <tr key={item.id} className="border-b border-gray-50 hover:bg-purple-50/50 transition-colors">
                                    <td className="p-4">
                                        <div className="flex items-center gap-4">
                                            <div
                                                className="w-16 h-12 bg-gray-900 rounded-lg flex items-center justify-center cursor-pointer group relative overflow-hidden"
                                                onClick={() => setReviewingMedia(item)}
                                            >
                                                {mediaTypeFilter === 'video' ? (
                                                    <Video className="text-gray-400 group-hover:scale-110 transition-transform" size={20} />
                                                ) : (
                                                    <Mic className="text-gray-400 group-hover:scale-110 transition-transform" size={20} />
                                                )}
                                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Play className="text-white fill-white" size={16} />
                                                </div>
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900 text-sm line-clamp-1">{item.skill_category || item.skill || 'Untitled'}</p>
                                                <p className="text-xs text-gray-500 line-clamp-1 w-48">{item.description}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center text-xs font-bold text-purple-700 overflow-hidden shrink-0">
                                                {item.user?.avatar_url ? (
                                                    <img src={item.user.avatar_url} alt="av" className="w-full h-full object-cover" />
                                                ) : (
                                                    item.user?.full_name?.charAt(0) || 'U'
                                                )}
                                            </div>
                                            <span className="text-sm font-medium text-gray-700">{item.user?.full_name || 'Unknown User'}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm text-gray-500 hidden md:table-cell">
                                        <div className="flex items-center gap-1.5">
                                            <Calendar size={14} />
                                            {new Date(item.created_at).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td className="p-4 hidden lg:table-cell">
                                        {item.is_flagged ? (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700">
                                                <AlertTriangle size={12} /> Flagged
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                                                <CheckCircle size={12} /> Active // stub for build safety
                                            </span>
                                        )}
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                onClick={() => setReviewingMedia(item)}
                                                className="p-2 text-gray-400 hover:text-purple-600 bg-white hover:bg-purple-50 rounded-lg transition-colors border border-gray-200"
                                                title="Review Content"
                                            >
                                                <Play size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleFlag(item.id)}
                                                className="p-2 text-gray-400 hover:text-amber-600 bg-white hover:bg-amber-50 rounded-lg transition-colors border border-gray-200"
                                                title="Flag Content"
                                            >
                                                <AlertTriangle size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(item.id)}
                                                className="p-2 text-gray-400 hover:text-red-600 bg-white hover:bg-red-50 rounded-lg transition-colors border border-gray-200"
                                                title="Delete Content"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {content.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-gray-400">
                                        No {mediaTypeFilter}s found on the platform.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Video/Audio Review Modal */}
            <AnimatePresence>
                {reviewingMedia && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setReviewingMedia(null)}
                            className="absolute inset-0 bg-black/90 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 10 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 10 }}
                            className="relative w-full max-w-4xl bg-gray-900 rounded-2xl overflow-hidden shadow-2xl z-[201] flex flex-col"
                        >
                            <div className="p-4 flex justify-between items-center border-b border-white/10 bg-black">
                                <h3 className="text-white font-bold tracking-wide">
                                    Reviewing: {reviewingMedia.skill_category || reviewingMedia.skill || 'Media'}
                                </h3>
                                <button
                                    onClick={() => setReviewingMedia(null)}
                                    className="p-2 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                </button>
                            </div>

                            <div className="h-[60vh] flex items-center justify-center p-4 bg-gray-900 relative">
                                {mediaTypeFilter === 'video' ? (
                                    <video
                                        src={reviewingMedia.media_url || reviewingMedia.video_url}
                                        controls
                                        autoPlay
                                        className="w-full h-full object-contain rounded-lg"
                                    />
                                ) : (
                                    <div className="text-white text-center w-full max-w-md">
                                        <div className="w-32 h-32 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse shadow-[0_0_40px_rgba(168,85,247,0.4)]">
                                            <Mic size={48} className="text-purple-400" />
                                        </div>
                                        <audio src={reviewingMedia.media_url} controls autoPlay className="w-full modern-audio-player" />
                                    </div>
                                )}
                            </div>

                            <div className="p-4 bg-gray-800 border-t border-white/10 flex justify-between items-center">
                                <div className="text-sm text-gray-300">
                                    <span className="font-bold text-white max-w-[200px] truncate block">
                                        {reviewingMedia.user?.full_name || 'Unknown Creator'}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                        Posted {new Date(reviewingMedia.created_at).toLocaleString()}
                                    </span>
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => handleFlag(reviewingMedia.id)}
                                        className="px-4 py-2 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 font-bold text-sm rounded-lg transition-colors flex items-center gap-2"
                                    >
                                        <AlertTriangle size={16} /> Flag Issue
                                    </button>
                                    <button
                                        onClick={() => handleDelete(reviewingMedia.id)}
                                        className="px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 font-bold text-sm rounded-lg transition-colors flex items-center gap-2"
                                    >
                                        <Trash2 size={16} /> Delete Content
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

// CheckCircle Stub since we didn't import it at the top level
function CheckCircle(props) {
    return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>;
}

export default AdminContentReview;
