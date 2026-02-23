import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Activity, BarChart2, DollarSign, LifeBuoy, CreditCard, UserCheck, Search, Menu } from 'lucide-react';
import Navbar from '../components/Navbar';
import Button from '../components/Button';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');

    const stats = [
        { title: "Total Users", value: "12,450", change: "+12%", icon: Users, color: "bg-blue-100 text-blue-600" },
        { title: "Daily Active Users", value: "3,200", change: "+5%", icon: Activity, color: "bg-green-100 text-green-600" },
        { title: "Revenue (MRR)", value: "$45,200", change: "+8%", icon: DollarSign, color: "bg-purple-100 text-purple-600" },
        { title: "Most Used Feature", value: "Video Uploads", change: "Stable", icon: BarChart2, color: "bg-orange-100 text-orange-600" },
    ];

    return (
        <div className="min-h-screen bg-[var(--bg-gray)] font-sans flex flex-col">
            <Navbar />

            <div className="flex-grow pt-24 md:pt-32 container mx-auto px-4 pb-12">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                    <div className="flex gap-2 w-full md:w-auto">
                        <Button variant="outline" className="w-full md:w-auto justify-center">Download Report</Button>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8 md:mb-12">
                    {stats.map((stat, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className={`p-3 rounded-lg ${stat.color}`}>
                                    <stat.icon size={24} />
                                </div>
                                <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">{stat.change}</span>
                            </div>
                            <div>
                                <h3 className="text-gray-500 text-sm font-medium">{stat.title}</h3>
                                <p className="text-2xl font-bold mt-1 max-w-full truncate" title={stat.value}>{stat.value}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Tabs & Content */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden min-h-[500px]">
                    <div className="border-b px-4 md:px-6 pt-6 overflow-x-auto no-scrollbar">
                        <div className="flex gap-8 min-w-max">
                            {['overview', 'users', 'payments', 'support'].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`pb-4 px-2 capitalize font-bold border-b-2 transition-colors whitespace-nowrap ${activeTab === tab ? 'border-[var(--primary)] text-[var(--primary)]' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="p-4 md:p-6">
                        {activeTab === 'overview' && (
                            <div className="text-center py-20 text-gray-400">
                                <BarChart2 className="w-16 h-16 mx-auto mb-4 opacity-50" />
                                <p>Overview Charts Placeholder</p>
                            </div>
                        )}

                        {activeTab === 'users' && (
                            <div>
                                <div className="flex flex-col md:flex-row justify-between mb-6 gap-4">
                                    <div className="relative w-full md:w-auto">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                        <input type="text" placeholder="Search users..." className="pl-9 pr-4 py-2 border rounded-lg w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]" />
                                    </div>
                                    <Button variant="primary" className="text-sm px-6 py-2.5 w-full md:w-auto justify-center font-bold shadow-lg shadow-purple-200/50 transform hover:-translate-y-0.5">Add User</Button>
                                </div>

                                <div className="overflow-x-auto -mx-4 md:mx-0">
                                    <div className="inline-block min-w-full align-middle px-4 md:px-0">
                                        <table className="min-w-full text-left">
                                            <thead>
                                                <tr className="border-b text-gray-500 text-sm">
                                                    <th className="pb-3 font-medium pl-2">Name</th>
                                                    <th className="pb-3 font-medium">Role</th>
                                                    <th className="pb-3 font-medium">Status</th>
                                                    <th className="pb-3 font-medium hidden md:table-cell">Joined</th>
                                                    <th className="pb-3 font-medium text-right pr-2">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {[1, 2, 3, 4].map(i => (
                                                    <tr key={i} className="border-b last:border-0 hover:bg-gray-50 transition-colors">
                                                        <td className="py-4 pl-2 font-medium">User {i}</td>
                                                        <td className="py-4 text-gray-500">Developer</td>
                                                        <td className="py-4"><span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold inline-block">Active</span></td>
                                                        <td className="py-4 text-gray-500 hidden md:table-cell">Jan 2024</td>
                                                        <td className="py-4 text-right pr-2"><Button variant="ghost" className="text-xs px-2 py-1 hover:bg-gray-200">Edit</Button></td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Other tabs */}
                        {(activeTab === 'payments' || activeTab === 'support') && (
                            <div className="text-center py-20 text-gray-400">
                                <p className="capitalize">{activeTab} module placeholder</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
