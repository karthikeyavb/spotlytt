import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Users, Activity, Clock, Target, CheckCircle, PlayCircle,
    MessageCircle, Repeat, TrendingUp, Heart, MousePointerClick,
    ArrowUpRight, ArrowDownRight, Minus, UserPlus, FileText, ThumbsUp, Eye
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { useToast } from '../../context/ToastContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';

const AdminLaunchDashboard = () => {
    const [stats, setStats] = useState(null);
    const [chartData, setChartData] = useState([]);
    const [hourlyData, setHourlyData] = useState([]);
    const [loading, setLoading] = useState(true);
    const { showToast } = useToast();

    useEffect(() => {
        fetchAll(true);
        const interval = setInterval(() => {
            fetchAll(false);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    const fetchAll = async (showLoader = true) => {
        try {
            if (showLoader) setLoading(true);
            const [analyticsRes, growthRes, hourlyRes] = await Promise.all([
                adminApi.getLaunchAnalytics(),
                adminApi.getDailyGrowthData(14),
                adminApi.getHourlyActivity(),
            ]);
            if (analyticsRes.success) setStats(analyticsRes.data);
            if (growthRes.success) setChartData(growthRes.data);
            if (hourlyRes.success) setHourlyData(hourlyRes.data);
        } catch (error) {
            showToast("Failed to load analytics: " + error.message, "error");
        } finally {
            if (showLoader) setLoading(false);
        }
    };

    if (loading || !stats) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
            </div>
        );
    }

    const TrendBadge = ({ changeData }) => {
        if (!changeData) return null;
        const { change, trend } = changeData;
        const color = trend === 'up' ? 'text-green-600 bg-green-50' : trend === 'down' ? 'text-red-600 bg-red-50' : 'text-gray-500 bg-gray-50';
        const Icon = trend === 'up' ? ArrowUpRight : trend === 'down' ? ArrowDownRight : Minus;
        return (
            <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-full ${color}`}>
                <Icon size={12} />
                {change}
            </span>
        );
    };

    const statCards = [
        { title: "Daily Active Users", value: stats.dailyActiveUsers, subtitle: `Today: ${stats.todayActiveUsers}`, change: stats.activeUsersChange, icon: Activity, color: "bg-blue-100 text-blue-600" },
        { title: "Post to Users Ratio", value: `${stats.postToUsersRatio}%`, subtitle: `Today's posts: ${stats.todayPosts}`, change: stats.postsChange, icon: Users, color: "bg-purple-100 text-purple-600" },
        { title: "Time to First Post", value: stats.timeToFirstPost, icon: Clock, color: "bg-orange-100 text-orange-600" },
        { title: "D7 Retention Rate", value: stats.d7RetentionRate, icon: Target, color: "bg-green-100 text-green-600" },
        { title: "Profile Completion", value: `${stats.profileCompletionRate}%`, icon: CheckCircle, color: "bg-indigo-100 text-indigo-600" },
        { title: "Media Completion Rate", value: stats.mediaCompletionRate, icon: PlayCircle, color: "bg-rose-100 text-rose-600" },
        { title: "1st Engagement (7d)", value: stats.firstEngagementReceived, icon: Heart, color: "bg-pink-100 text-pink-600" },
        { title: "Feed Return Rate", value: stats.feedReturnRate, icon: Repeat, color: "bg-teal-100 text-teal-600" },
        { title: "Growth Rate", value: stats.growthRate, icon: TrendingUp, color: "bg-emerald-100 text-emerald-600" },
        { title: "Engagement Rate", value: stats.engagementRate, subtitle: `Today's likes: ${stats.todayLikes}`, change: stats.likesChange, icon: MessageCircle, color: "bg-amber-100 text-amber-600" },
        { title: "Click-Through Rate", value: stats.ctr, subtitle: `Today's views: ${stats.todayViews}`, change: stats.viewsChange, icon: MousePointerClick, color: "bg-cyan-100 text-cyan-600" },
    ];

    const todayCards = [
        { title: "Today's Signups", value: stats.todaySignups, change: stats.signupsChange, icon: UserPlus, color: "bg-violet-100 text-violet-600" },
        { title: "Today's Posts", value: stats.todayPosts, change: stats.postsChange, icon: FileText, color: "bg-fuchsia-100 text-fuchsia-600" },
        { title: "Today's Likes", value: stats.todayLikes, change: stats.likesChange, icon: ThumbsUp, color: "bg-lime-100 text-lime-600" },
        { title: "Today's Views", value: stats.todayViews, change: stats.viewsChange, icon: Eye, color: "bg-sky-100 text-sky-600" },
    ];

    const lastUpdatedTime = stats.lastUpdated
        ? new Date(stats.lastUpdated).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        : '';

    return (
        <div className="pb-12">
            <div className="mb-8 flex items-end justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Launch Analytics</h1>
                    <p className="text-gray-500 mt-1">Real-time engagement metrics and platform health.</p>
                </div>
                {lastUpdatedTime && (
                    <p className="text-xs text-gray-400">Last updated: {lastUpdatedTime}</p>
                )}
            </div>

            {/* Today's Activity — Dynamic Cards */}
            <div className="mb-8">
                <h2 className="text-lg font-bold text-gray-800 mb-4">📊 Today's Activity <span className="text-sm font-normal text-gray-400">(vs yesterday)</span></h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {todayCards.map((card, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100"
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div className={`p-2 rounded-lg ${card.color}`}>
                                    <card.icon size={18} />
                                </div>
                                <TrendBadge changeData={card.change} />
                            </div>
                            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                            <p className="text-xs text-gray-500 mt-1">{card.title}</p>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Main KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map((stat, idx) => (
                    <motion.div
                        key={idx}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.05 }}
                        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-3 rounded-xl ${stat.color}`}>
                                <stat.icon size={24} />
                            </div>
                            {stat.change && <TrendBadge changeData={stat.change} />}
                        </div>
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium mb-1">{stat.title}</h3>
                            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                            {stat.subtitle && (
                                <p className="text-xs text-gray-400 mt-1">{stat.subtitle}</p>
                            )}
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Hourly Activity Chart */}
            {hourlyData.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8"
                >
                    <h3 className="text-lg font-bold text-gray-900 mb-2">⏰ Today's Hourly Activity</h3>
                    <p className="text-sm text-gray-400 mb-6">Posts, comments, likes, and views per hour today</p>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={hourlyData} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 11 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 11 }} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                                />
                                <Legend />
                                <Bar dataKey="posts" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Posts" />
                                <Bar dataKey="comments" fill="#06b6d4" radius={[4, 4, 0, 0]} name="Comments" />
                                <Bar dataKey="likes" fill="#f43f5e" radius={[4, 4, 0, 0]} name="Likes" />
                                <Bar dataKey="views" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Views" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            )}

            {/* Daily Growth Chart (Real Data) */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8"
            >
                <h3 className="text-lg font-bold text-gray-900 mb-2">📈 User Growth Trend (Last 14 Days)</h3>
                <p className="text-sm text-gray-400 mb-6">Daily signups and active users</p>
                <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorSignups" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} dx={-10} />
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                            <Tooltip
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                            />
                            <Legend />
                            <Area type="monotone" dataKey="signups" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorSignups)" name="Signups" />
                            <Area type="monotone" dataKey="activeUsers" stroke="#06b6d4" strokeWidth={3} fillOpacity={1} fill="url(#colorActive)" name="Active Users" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </motion.div>
        </div>
    );
};

export default AdminLaunchDashboard;
