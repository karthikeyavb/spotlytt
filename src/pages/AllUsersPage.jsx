import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { UserPlus, UserCheck, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getInitials } from '../utils/avatarUtils';

const AllUsersPage = () => {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [followStatuses, setFollowStatuses] = useState({}); // { userId: { isFollowing: bool, status: 'pending'|'accepted' } }

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const data = await api.users.getAll(user?.id);
                setUsers(data);

                // Fetch follow status for each user if logged in
                if (user) {
                    const statuses = {};
                    await Promise.all(data.map(async (u) => {
                        const status = await api.users.getFollowStatus(u.id, user.id);
                        statuses[u.id] = status;
                    }));
                    setFollowStatuses(statuses);
                }
            } catch (error) {
                console.error("Failed to fetch users", error);
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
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
                const res = await api.users.follow(targetUser.id, user.id);
                // Currently server returns "Follow request sent" or "Followed successfully"
                // But simplified here, we can set based on response or assume pending/accepted
                // Ideally API returns the new status.
                // For now, let's assume if it wasn't an error, it's 'pending' as per implementation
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
            <div className="container mx-auto px-4 pt-32 max-w-6xl">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Discover People</h1>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {users.map((targetUser) => {
                        const status = followStatuses[targetUser.id];
                        const isPending = status?.status === 'pending';
                        const isFollowing = status?.isFollowing; // accepted

                        return (
                            <div key={targetUser.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 transition-all hover:shadow-md">
                                <Link to={`/${targetUser.username || targetUser.id}`} className="shrink-0">
                                    <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[var(--primary)] object-cover bg-purple-100 flex items-center justify-center text-purple-600 font-bold text-xl">
                                        {targetUser.avatar_url ? (
                                            <img src={targetUser.avatar_url} alt={targetUser.full_name || 'User'} className="w-full h-full object-cover" />
                                        ) : (
                                            getInitials(targetUser)
                                        )}
                                    </div>
                                </Link>

                                <div className="flex-grow min-w-0 py-1">
                                    <Link to={`/${targetUser.username || targetUser.id}`}>
                                        <h3 className="font-bold text-[15px] sm:text-base text-gray-900 truncate">{targetUser.full_name}</h3>
                                    </Link>
                                    <p className="text-xs sm:text-sm text-gray-500 truncate">{targetUser.headline || 'Spotlight Member'}</p>
                                    <p className="text-[10px] sm:text-xs text-gray-400 mt-1">{targetUser.location || 'No location'}</p>
                                </div>

                                {user && user.id !== targetUser.id && (
                                    <Button
                                        onClick={() => handleFollow(targetUser)}
                                        className={`shrink-0 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors ${isFollowing
                                            ? 'bg-gray-100 text-gray-800 hover:bg-red-50 hover:text-red-600'
                                            : isPending
                                                ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                                                : 'bg-purple-600 text-white hover:bg-purple-700'
                                            }`}
                                    >
                                        {isFollowing ? (
                                            <>
                                                <UserCheck size={16} /> Following
                                            </>
                                        ) : isPending ? (
                                            <>
                                                <Clock size={16} /> Requested
                                            </>
                                        ) : (
                                            <>
                                                <UserPlus size={16} /> Follow
                                            </>
                                        )}
                                    </Button>
                                )}
                            </div>
                        );
                    })}

                    {users.length === 0 && (
                        <div className="col-span-full text-center py-12 text-gray-500">
                            No other users found.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AllUsersPage;
