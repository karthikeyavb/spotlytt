import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Link as LinkIcon, Calendar, Users, Briefcase, Plus, Settings, Video, Mic, Award, X, Share2, Play, MessageSquare, Trophy, CheckCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

const ProfilePage = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('videos');
    const [showFab, setShowFab] = useState(false);
    const navigate = useNavigate();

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
                                <div className="w-32 h-32 md:w-40 md:h-40 rounded-3xl overflow-hidden border-4 border-white shadow-lg relative z-10">
                                    <img
                                        src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=774&q=80"
                                        alt="Profile"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            </div>

                            <Button className="w-full lg:w-40 !bg-white !text-purple-600 border border-gray-200 hover:bg-gray-50 hover:border-gray-300 shadow-sm rounded-xl py-2.5 font-bold flex items-center justify-center gap-2 transition-all">
                                <Share2 size={18} />
                                Share
                            </Button>
                        </div>

                        {/* Middle Column: Info */}
                        <div className="flex-grow pt-2 w-full">
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-2">
                                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">Mark Thompson</h1>
                                <div className="flex flex-wrap justify-center lg:justify-end gap-3 w-full lg:w-auto">
                                    <Button className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-xl font-bold shadow-md transition-all hover:shadow-lg flex-1 lg:flex-none">
                                        Follow
                                    </Button>
                                    <Button variant="outline" className="!border-gray-200 !text-purple-600 hover:bg-gray-50 px-6 py-2 rounded-xl font-bold transition-colors flex-1 lg:flex-none">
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

                            <p className="text-purple-600 font-bold text-lg md:text-xl mb-4">Senior Python Developer</p>

                            <div className="flex items-center justify-center lg:justify-start gap-2 text-gray-500 mb-6 md:mb-8">
                                <MapPin size={18} className="text-pink-500" />
                                <span>San Francisco, CA</span>
                            </div>

                            <div className="flex justify-center lg:justify-start gap-8 md:gap-12 mb-8 border-b border-gray-100 pb-8 w-full">
                                <div className="text-center lg:text-left">
                                    <div className="font-bold text-xl md:text-2xl text-gray-900">12</div>
                                    <div className="text-xs text-gray-500 font-bold tracking-wider uppercase mt-1">POST</div>
                                </div>
                                <div className="text-center lg:text-left">
                                    <div className="font-bold text-xl md:text-2xl text-gray-900">2.4k</div>
                                    <div className="text-xs text-gray-500 font-bold tracking-wider uppercase mt-1">FOLLOWERS</div>
                                </div>
                                <div className="text-center lg:text-left">
                                    <div className="font-bold text-xl md:text-2xl text-gray-900">420</div>
                                    <div className="text-xs text-gray-500 font-bold tracking-wider uppercase mt-1">FOLLOWING</div>
                                </div>
                            </div>

                            <p className="text-gray-600 leading-relaxed max-w-2xl text-base md:text-lg mx-auto lg:mx-0">
                                Specializing in scalable backend architectures and data processing pipelines. Passionate about Python, automation, and building systems that solve complex real-world problems.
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
                                {[
                                    { id: 1, title: "PYTHON DEVELOPMENT", comments: 52, views: "18.9k", color: "bg-purple-600" },
                                    { id: 2, title: "DATA ENGINEERING", comments: 18, views: "14.7k", color: "bg-indigo-600" },
                                    { id: 3, title: "MACHINE LEARNING", comments: 27, views: "12.4k", color: "bg-violet-600" },
                                    { id: 4, title: "API DESIGN", comments: 14, views: "9.2k", color: "bg-fuchsia-600" }
                                ].map((video) => (
                                    <div key={video.id} className="group relative aspect-[3/4] rounded-3xl overflow-hidden cursor-pointer shadow-md hover:shadow-xl transition-all hover:-translate-y-1">
                                        <img
                                            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=774&q=80"
                                            alt="Video thumbnail"
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-90"></div>

                                        <div className="absolute bottom-4 left-4 right-4">
                                            <div className={`${video.color} inline-block px-3 py-1 rounded-full text-[10px] font-bold text-white mb-3 tracking-wider shadow-lg`}>
                                                {video.title}
                                            </div>

                                            <div className="flex items-center gap-4 text-white/90 text-xs font-medium">
                                                <div className="flex items-center gap-1.5">
                                                    <MessageSquare size={14} className="fill-white/20" />
                                                    <span>{video.comments}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <div className="w-4 h-4 rounded-full border border-white/30 flex items-center justify-center">
                                                        <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                                                    </div>
                                                    <span>{video.views}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* VOICE TAB */}
                        {activeTab === 'audio' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                                {[
                                    { id: 1, title: "Python Optimization: Log 1", time: "4:45", published: "PUBLISHED 2D AGO" },
                                    { id: 2, title: "Python Optimization: Log 2", time: "4:45", published: "PUBLISHED 2D AGO" },
                                    { id: 3, title: "Python Optimization: Log 3", time: "4:45", published: "PUBLISHED 2D AGO" },
                                    { id: 4, title: "Python Optimization: Log 4", time: "4:45", published: "PUBLISHED 2D AGO" }
                                ].map((item) => (
                                    <div key={item.id} className="bg-white p-5 md:p-6 rounded-[2rem] shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer group">
                                        <div className="flex gap-4 md:gap-5 items-start mb-6">
                                            <div className="w-14 h-14 md:w-16 md:h-16 bg-purple-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-purple-200">
                                                <div className="w-5 h-5 md:w-6 md:h-6 bg-white rounded-full"></div>
                                            </div>
                                            <div>
                                                <div className="bg-black text-white text-[10px] font-bold px-2 py-0.5 rounded-full inline-block mb-2 tracking-wider">
                                                    LIVE
                                                </div>
                                                <h3 className="font-bold text-base md:text-lg text-gray-900 leading-tight group-hover:text-purple-600 transition-colors">
                                                    {item.title}
                                                </h3>
                                                <p className="text-xs text-gray-400 font-bold mt-1 tracking-wide">
                                                    {item.time} • {item.published}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Waveform Visualization */}
                                        <div className="flex gap-1 items-end h-8 justify-between opacity-50 group-hover:opacity-80 transition-opacity">
                                            {[...Array(20)].map((_, i) => (
                                                <div
                                                    key={i}
                                                    className="w-1 md:w-1.5 bg-gray-300 rounded-full"
                                                    style={{ height: `${Math.max(20, Math.random() * 100)}%` }}
                                                ></div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* SKILLS TAB */}
                        {activeTab === 'skills' && (
                            <div className="max-w-4xl mx-auto space-y-6 md:space-y-8">
                                {/* Skills List */}
                                <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-sm border border-gray-100">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="w-8 h-1 bg-purple-600 rounded-full"></div>
                                        <h3 className="text-lg font-bold tracking-wider uppercase text-gray-900">SKILLS</h3>
                                    </div>
                                    <div className="flex flex-wrap gap-2 md:gap-3">
                                        {(user?.skills || ['Python', 'Django', 'FastAPI', 'AWS', 'Docker', 'Kubernetes', 'PostgreSQL']).map((skill, index) => (
                                            <span key={index} className="bg-purple-50 text-purple-700 px-3 py-1.5 md:px-4 md:py-2 rounded-xl text-xs md:text-sm font-bold border border-purple-100">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* Career Summary */}
                                <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-sm border border-gray-100">
                                    <div className="flex items-center gap-3 mb-8">
                                        <div className="w-8 h-1 bg-purple-600 rounded-full"></div>
                                        <h3 className="text-lg font-bold tracking-wider uppercase text-gray-900">CAREER SUMMARY</h3>
                                    </div>

                                    <div className="relative border-l-2 border-purple-100 ml-3 space-y-12 pl-6 md:pl-8 py-2">
                                        {[
                                            { role: "Senior Python Engineer", company: "TECHCORP", type: "CURRENT", date: "JAN 2021 — PRESENT", desc: "Lead developer for core backend services. Optimized data ingestion pipelines resulting in 40% performance gain." },
                                            { role: "Backend Developer", company: "DATASYSTEMS", type: "3 YEARS", date: "AUG 2017 — DEC 2020", desc: "Developed and maintained RESTful APIs using Django and FastAPI." }
                                        ].map((job, index) => (
                                            <div key={index} className="relative">
                                                <div className={`absolute -left-[33px] md:-left-[41px] top-1 w-5 h-5 rounded-full border-4 border-white shadow-sm ${index === 0 ? 'bg-purple-600 ring-4 ring-purple-100' : 'bg-gray-200'}`}></div>

                                                <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-2">
                                                    <h4 className="text-lg md:text-xl font-bold text-gray-900">{job.role}</h4>
                                                    <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase ${index === 0 ? 'bg-purple-100 text-purple-600' : 'bg-orange-100 text-orange-600'}`}>
                                                        {job.type} • {job.company}
                                                    </span>
                                                </div>

                                                <p className="text-xs text-gray-400 font-bold tracking-widest uppercase mb-4">{job.date}</p>
                                                <p className="text-gray-600 leading-relaxed text-base md:text-lg">
                                                    {job.desc}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Floating Action Button (Preserved) */}
            <div className="fixed bottom-6 right-6 md:bottom-8 md:right-8 z-50">
                <AnimatePresence>
                    {showFab && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.8, y: 10 }}
                            className="mb-4 flex flex-col gap-3 items-end"
                        >
                            <Button variant="secondary" className="shadow-lg flex items-center gap-2 whitespace-nowrap">
                                <Video size={18} /> Record Video
                            </Button>
                            <Button variant="secondary" className="shadow-lg flex items-center gap-2 whitespace-nowrap">
                                <Mic size={18} /> Record Audio
                            </Button>
                            <Button variant="secondary" className="shadow-lg flex items-center gap-2 whitespace-nowrap">
                                <MapPin size={18} /> Add Location
                            </Button>
                        </motion.div>
                    )}
                </AnimatePresence>

                <button
                    onClick={() => setShowFab(!showFab)}
                    className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105 ${showFab ? 'bg-gray-800 rotate-45' : 'bg-purple-600'}`}
                >
                    {showFab ? <X className="text-white" /> : <Plus className="text-white w-6 h-6 md:w-8 md:h-8" />}
                </button>
            </div>
        </div>
    );
};

export default ProfilePage;
