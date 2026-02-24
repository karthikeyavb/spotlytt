import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Users, Activity, Clock, Target, CheckCircle, PlayCircle,
    MessageCircle, Repeat, TrendingUp, Heart, MousePointerClick
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { useToast } from '../../context/ToastContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Dummy data for the line chart since we don't have historical timeseries yet
const chartData = [
    { name: 'Mon', users: 120 },
    { name: 'Tue', users: 150 },
    { name: 'Wed', users: 180 },
    { name: 'Thu', users: 190 },
    { name: 'Fri', users: 240 },
    { name: 'Sat', users: 280 },
    { name: 'Sun', users: 310 },
];

const AdminLaunchDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const { showToast } = useToast();

    useEffect(() => {
        fetchAnalytics(true);
        const interval = setInterval(() => {
            fetchAnalytics(false);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    const fetchAnalytics = async (showLoader = true) => {
        try {
            if (showLoader) setLoading(true);
            const res = await adminApi.getLaunchAnalytics();
            if (res.success) {
                setStats(res.data);
            }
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

    const statCards = [
        { title: "Daily Active Users", value: stats.dailyActiveUsers, icon: Activity, color: "bg-blue-100 text-blue-600" },
        { title: "Post to Users Ratio", value: `${stats.postToUsersRatio}%`, icon: Users, color: "bg-purple-100 text-purple-600" },
        { title: "Time to First Post", value: stats.timeToFirstPost, icon: Clock, color: "bg-orange-100 text-orange-600" },
        { title: "D7 Retention Rate", value: stats.d7RetentionRate, icon: Target, color: "bg-green-100 text-green-600" },
        { title: "Profile Completion", value: `${stats.profileCompletionRate}%`, icon: CheckCircle, color: "bg-indigo-100 text-indigo-600" },
        { title: "Media Completion Rate", value: stats.mediaCompletionRate, icon: PlayCircle, color: "bg-rose-100 text-rose-600" },
        { title: "1st Engagement (7d)", value: stats.firstEngagementReceived, icon: Heart, color: "bg-pink-100 text-pink-600" },
        { title: "Feed Return Rate", value: stats.feedReturnRate, icon: Repeat, color: "bg-teal-100 text-teal-600" },
        { title: "Growth Rate", value: stats.growthRate, icon: TrendingUp, color: "bg-emerald-100 text-emerald-600" },
        { title: "Engagement Rate", value: stats.engagementRate, icon: MessageCircle, color: "bg-amber-100 text-amber-600" },
        { title: "Click-Through Rate", value: stats.ctr, icon: MousePointerClick, color: "bg-cyan-100 text-cyan-600" },
    ];

    return (
        <div className="pb-12">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Launch Analytics</h1>
                <p className="text-gray-500 mt-1">Real-time engagement metrics and platform health.</p>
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
                        </div>
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium mb-1">{stat.title}</h3>
                            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Growth Chart */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8"
            >
                <h3 className="text-lg font-bold text-gray-900 mb-6">User Growth Trend (Active Users)</h3>
                <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} dx={-10} />
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                            <Tooltip
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                            />
                            <Area type="monotone" dataKey="users" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorUsers)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </motion.div>
        </div>
    );
};

export default AdminLaunchDashboard;
