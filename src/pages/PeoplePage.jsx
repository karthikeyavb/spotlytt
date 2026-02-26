
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getInitials } from '../utils/avatarUtils';
import { UserPlus, UserCheck, Clock, Check, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const PeoplePage = () => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [users, setUsers] = useState([]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [followStatuses, setFollowStatuses] = useState({}); // { userId: { isFollowing: bool, status: 'pending'|'accepted' } }

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch all users
                const allUsersData = await api.users.getAll(user?.id);
                setUsers(allUsersData);

                if (user) {
                    // Fetch follow requests
                    const requestsData = await api.users.getFollowRequests(user.id);
                    setRequests(requestsData);

                    // Fetch follow statuses for each user
                    const statuses = {};
                    await Promise.all(allUsersData.map(async (u) => {
                        const status = await api.users.getFollowStatus(u.id, user.id);
                        statuses[u.id] = status;
                    }));
                    setFollowStatuses(statuses);
                }
            } catch (error) {
                console.error("Failed to fetch data", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user]);

    const handleFollow = async (targetUser) => {
        if (!user) return showToast("Please login to follow", "error");

        const currentStatus = followStatuses[targetUser.id];

        try {
            if (currentStatus?.isFollowing || currentStatus?.status === 'pending') {
                // Unfollow or Cancel Request
                await api.users.unfollow(targetUser.id, user.id);
                setFollowStatuses(prev => ({
                    ...prev,
                    [targetUser.id]: { isFollowing: false, status: null }
                }));
            } else {
                // Follow
                await api.users.follow(targetUser.id, user.id);
                setFollowStatuses(prev => ({
                    ...prev,
                    [targetUser.id]: { isFollowing: false, status: 'pending' }
                }));
            }
        } catch (error) {
            console.error("Action failed", error);
            showToast("Failed to update follow status", "error");
        }
    };

    const handleResponse = async (requesterId, action) => {
        try {
            await api.users.respondToFollowRequest(user.id, requesterId, action);
            setRequests(prev => prev.filter(r => r.follower_id !== requesterId));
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

    return (
        <div className="min-h-screen bg-gray-50 font-sans pb-20">
            <Navbar />
            <div className="container mx-auto px-4 pt-28 md:pt-32 max-w-7xl">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Left Column: Discover People */}
                    <div className="w-full lg:w-2/3">
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6 md:mb-8">Discover New People</h1>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                            {users.map((targetUser) => {
                                const status = followStatuses[targetUser.id];
                                const isPending = status?.status === 'pending';
                                const isFollowing = status?.isFollowing;

                                return (
                                    <div key={targetUser.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 transition-all hover:shadow-md">
                                        <Link to={`/profile/${targetUser.id}`} className="shrink-0">
                                            <div className="w-14 h-14 md:w-16 md:h-16 rounded-full overflow-hidden border-2 border-[var(--primary)] object-cover bg-purple-100 flex items-center justify-center text-purple-600 font-bold text-xl">
                                                {targetUser.avatar_url ? (
                                                    <img src={targetUser.avatar_url} alt={targetUser.full_name || 'User'} className="w-full h-full object-cover" />
                                                ) : (
                                                    getInitials(targetUser)
                                                )}
                                            </div>
                                        </Link>

                                        <div className="flex-grow min-w-0 py-1">
                                            <Link to={`/profile/${targetUser.id}`}>
                                                <h3 className="font-bold text-gray-900 truncate text-[15px] sm:text-lg hover:text-purple-600 transition-colors">{targetUser.full_name}</h3>
                                            </Link>
                                            <p className="text-xs sm:text-sm text-gray-500 truncate mt-0.5">{targetUser.headline || 'Spotlight Member'}</p>
                                            <p className="text-[10px] sm:text-xs text-gray-400 mt-1 truncate">{targetUser.location || 'No location'}</p>
                                        </div>

                                        {user && user.id !== targetUser.id && (
                                            <Button
                                                onClick={() => handleFollow(targetUser)}
                                                className={`shrink-0 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all active:scale-95 ${isFollowing
                                                    ? 'bg-gray-100 text-gray-800 hover:bg-red-50 hover:text-red-600'
                                                    : isPending
                                                        ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                                                        : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:shadow-lg shadow-purple-200'
                                                    }`}
                                            >
                                                {isFollowing ? (
                                                    <UserCheck size={16} className="hidden sm:block" />
                                                ) : isPending ? (
                                                    <Clock size={16} className="hidden sm:block" />
                                                ) : (
                                                    <UserPlus size={16} className="hidden sm:block" />
                                                )}
                                                <span>
                                                    {isFollowing ? 'Following' : isPending ? 'Requested' : 'Follow'}
                                                </span>
                                            </Button>
                                        )}
                                    </div>
                                );
                            })}

                            {users.length === 0 && (
                                <div className="col-span-full text-center py-12 text-gray-500 bg-white rounded-2xl border border-dashed border-gray-200">
                                    No other users found.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Follow Requests */}
                    <div className="w-full lg:w-1/3 mt-8 lg:mt-[72px]">
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 sticky top-24">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center justify-between">
                                Follow Requests
                                {requests.length > 0 && (
                                    <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                                        {requests.length}
                                    </span>
                                )}
                            </h2>

                            <div className="space-y-4">
                                {requests.map((request) => {
                                    const requester = request.follower;
                                    if (!requester) return null;

                                    return (
                                        <div key={request.follower_id} className="flex flex-col gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                                            <div className="flex items-center gap-3">
                                                <Link to={`/profile/${requester.id}`} className="shrink-0">
                                                    <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[var(--primary)] object-cover bg-purple-100 flex items-center justify-center text-purple-600 font-bold text-base">
                                                        {requester.avatar_url ? (
                                                            <img src={requester.avatar_url} alt={requester.full_name || 'User'} className="w-full h-full object-cover" />
                                                        ) : (
                                                            getInitials(requester)
                                                        )}
                                                    </div>
                                                </Link>
                                                <div className="min-w-0">
                                                    <Link to={`/profile/${requester.id}`}>
                                                        <h3 className="font-bold text-gray-900 text-sm truncate hover:text-purple-600 transition-colors">
                                                            {requester.full_name}
                                                        </h3>
                                                    </Link>
                                                    <p className="text-xs text-gray-500 truncate">{requester.headline || 'Wants to follow you'}</p>
                                                </div>
                                            </div>

                                            <div className="flex gap-2 w-full">
                                                <Button
                                                    onClick={() => handleResponse(requester.id, 'accept')}
                                                    className="flex-1 bg-purple-600 text-white hover:bg-purple-700 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                                                >
                                                    <Check size={14} /> Accept
                                                </Button>
                                                <Button
                                                    onClick={() => handleResponse(requester.id, 'reject')}
                                                    className="flex-1 bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600 border border-gray-200 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                                                >
                                                    <X size={14} /> Delete
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}

                                {requests.length === 0 && (
                                    <div className="text-center py-8">
                                        <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                                            <Check className="text-gray-300" size={24} />
                                        </div>
                                        <p className="text-gray-500 text-sm">No pending requests</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PeoplePage;
