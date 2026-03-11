import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Check, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getInitials } from '../utils/avatarUtils';

const FollowRequestsPage = () => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRequests = async () => {
            if (user) {
                try {
                    const data = await api.users.getFollowRequests(user.id);
                    setRequests(data);
                } catch (error) {
                    console.error("Failed to fetch requests", error);
                } finally {
                    setLoading(false);
                }
            } else {
                setLoading(false);
            }
        };

        fetchRequests();
    }, [user]);

    const handleResponse = async (requesterId, action) => {
        try {
            await api.users.respondToFollowRequest(user.id, requesterId, action);
            setRequests(prev => prev.filter(r => r.follower_id !== requesterId));
            showToast(`Request ${action}ed successfully`, "success");
        } catch (error) {
            console.error("Failed to respond", error);
            showToast("Failed to process request", "error");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <p>Please log in to view requests.</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 font-sans pb-20">
            <Navbar />
            <div className="container mx-auto px-4 pt-32 max-w-4xl">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Follow Requests</h1>

                <div className="grid grid-cols-1 gap-4">
                    {requests.map((request) => {
                        const requester = request.follower; // Joined in query
                        if (!requester) return null;

                        return (
                            <div key={request.follower_id} className="bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between gap-4">
                                <Link to={`/${requester.username || requester.id}`} className="flex items-center gap-4 group">
                                    <div className="w-12 h-12 md:w-16 md:h-16 rounded-full overflow-hidden border-2 border-[var(--primary)] object-cover bg-purple-100 flex items-center justify-center text-purple-600 font-bold text-xl">
                                        {requester.avatar_url ? (
                                            <img src={requester.avatar_url} alt={requester.full_name || 'User'} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                        ) : (
                                            getInitials(requester)
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900 group-hover:text-purple-600 transition-colors">{requester.full_name}</h3>
                                        <p className="text-sm text-gray-500">{requester.headline || 'Wants to follow you'}</p>
                                    </div>
                                </Link>

                                <div className="flex items-center gap-2 md:gap-3">
                                    <Button
                                        onClick={() => handleResponse(requester.id, 'accept')}
                                        className="bg-purple-600 text-white hover:bg-purple-700 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2"
                                    >
                                        <Check size={18} /> <span className="hidden md:inline">Accept</span>
                                    </Button>
                                    <Button
                                        onClick={() => handleResponse(requester.id, 'reject')}
                                        className="bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600 border border-gray-200 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2"
                                    >
                                        <X size={18} /> <span className="hidden md:inline">Delete</span>
                                    </Button>
                                </div>
                            </div>
                        );
                    })}

                    {requests.length === 0 && (
                        <div className="text-center py-16 bg-white rounded-3xl border border-gray-100 shadow-sm">
                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Check className="text-gray-300" size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">All Caught Up</h3>
                            <p className="text-gray-500">You don't have any pending follow requests.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FollowRequestsPage;
