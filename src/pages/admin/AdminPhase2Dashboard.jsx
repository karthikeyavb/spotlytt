import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    BellRing, Users, Eye, Search, Calendar, History,
    Share2, Network, PieChart, Play, MousePointer,
    ArrowUpRight, ArrowDownRight, Minus
} from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { useToast } from '../../context/ToastContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const AdminPhase2Dashboard = () => {
    const [stats, setStats] = useState(null);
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
            const [analyticsRes, hourlyRes] = await Promise.all([
                adminApi.getPhase2Analytics(),
                adminApi.getHourlyActivity(),
            ]);
            if (analyticsRes.success) setStats(analyticsRes.data);
            if (hourlyRes.success) setHourlyData(hourlyRes.data);
        } catch (error) {
            showToast("Failed to load Phase 2 analytics: " + error.message, "error");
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

    // Workaround to not pollute imports
    function RepeatIcon(props) {
        return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="17 1 21 5 17 9"></polyline><path d="M3 11V9a4 4 0 0 1 4-4h14"></path><polyline points="7 23 3 19 7 15"></polyline><path d="M21 13v2a4 4 0 0 1-4 4H3"></path></svg>;
    }

    const statCards = [
        { title: "Notification CTR", value: stats.notificationCtr, icon: BellRing, color: "bg-blue-100 text-blue-600" },
        { title: "Unique Visitors", value: stats.uniqueVisitors, icon: Users, color: "bg-purple-100 text-purple-600" },
        { title: "Total Video Views", value: stats.videoViews, subtitle: `Today: ${stats.todayVideoViews || 0}`, change: stats.videoViewsChange, icon: Eye, color: "bg-orange-100 text-orange-600" },
        { title: "Total Watch Time", value: stats.watchTime, icon: Play, color: "bg-red-100 text-red-600" },
        { title: "Search Rate", value: stats.searchRate, icon: Search, color: "bg-indigo-100 text-indigo-600" },
        { title: "Monthly Active Users", value: stats.monthlyActiveUsers, subtitle: `Today active: ${stats.todayActiveUsers || 0}`, change: stats.activeUsersChange, icon: Calendar, color: "bg-green-100 text-green-600" },
        { title: "D30 Retention Rate", value: stats.d30RetentionRate, icon: History, color: "bg-teal-100 text-teal-600" },
        { title: "One and Done Rate", value: stats.oneAndDoneRate, icon: MousePointer, color: "bg-rose-100 text-rose-600" },
        { title: "Re-watch Rate", value: stats.rewatchRate, icon: RepeatIcon, color: "bg-sky-100 text-sky-600" },
        { title: "Viral Coefficient (K-Factor)", value: stats.viralCoefficient, icon: Network, color: "bg-emerald-100 text-emerald-600" },
        { title: "Share Rate", value: stats.shareRate, icon: Share2, color: "bg-amber-100 text-amber-600" },
    ];

    const lastUpdatedTime = stats.lastUpdated
        ? new Date(stats.lastUpdated).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        : '';

    return (
        <div className="pb-12">
            <div className="mb-8 flex items-end justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Phase II Analytics</h1>
                    <p className="text-gray-500 mt-1">Deep retention, demographic, and viral growth metrics.</p>
                </div>
                {lastUpdatedTime && (
                    <p className="text-xs text-gray-400">Last updated: {lastUpdatedTime}</p>
                )}
            </div>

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
                    transition={{ delay: 0.4 }}
                    className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8"
                >
                    <h3 className="text-lg font-bold text-gray-900 mb-2">⏰ Today's Hourly Activity</h3>
                    <p className="text-sm text-gray-400 mb-6">Activity count per hour today</p>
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
                                <Bar dataKey="totalActivity" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Total Activity" />
                                <Bar dataKey="activeUsers" fill="#06b6d4" radius={[4, 4, 0, 0]} name="Active Users" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            )}

            {/* Demographics Area */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
            >
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                        <PieChart size={20} />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">Audience Demographics by Role</h3>
                </div>

                <div className="space-y-4">
                    {stats.demographics?.roles.map((role, idx) => (
                        <div key={idx}>
                            <div className="flex justify-between text-sm mb-1.5">
                                <span className="font-medium text-gray-700">{role.name}</span>
                                <span className="font-bold text-gray-900">{role.value}%</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2.5">
                                <div
                                    className="bg-indigo-600 h-2.5 rounded-full"
                                    style={{ width: `${role.value}%` }}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
};

export default AdminPhase2Dashboard;
