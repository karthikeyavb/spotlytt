import React, { useState } from 'react';
import { Search, MoreVertical, Send, Phone, Video, ArrowLeft, ChevronLeft } from 'lucide-react';
import Navbar from '../components/Navbar';

const MessagePage = () => {
    const [activeChat, setActiveChat] = useState(1);
    const [showChatMobile, setShowChatMobile] = useState(false); // For mobile view toggle

    const conversations = [
        { id: 1, name: "Sarah Jones", lastMessage: "Hey, are you free for a call?", time: "10:30 AM", unread: 2 },
        { id: 2, name: "TechFlow Recruiter", lastMessage: "We'd like to schedule an interview.", time: "Yesterday", unread: 0 },
        { id: 3, name: "Alex Chen", lastMessage: "Thanks for the feedback!", time: "Yesterday", unread: 0 },
    ];

    const messages = [
        { id: 1, sender: "Sarah Jones", text: "Hi! I saw your recent video on System Design.", time: "10:28 AM" },
        { id: 2, sender: "Sarah Jones", text: "It was really helpful. I have a question about the caching strategy.", time: "10:29 AM" },
        { id: 3, sender: "Me", text: "Glad you liked it! What's your question?", time: "10:30 AM" },
        { id: 4, sender: "Sarah Jones", text: "Hey, are you free for a call?", time: "10:30 AM" },
    ];

    const handleChatSelect = (id) => {
        setActiveChat(id);
        setShowChatMobile(true);
    };

    return (
        <div className="h-screen flex flex-col bg-[var(--bg-gray)] font-sans fixed inset-0">
            <Navbar />

            <div className="flex-grow pt-20 md:pt-24 flex container mx-auto px-0 md:px-4 py-0 md:py-4 gap-4 h-full overflow-hidden">
                {/* Sidebar (Conversations List) */}
                <div className={`w-full md:w-1/3 bg-white md:rounded-xl shadow-sm overflow-hidden flex flex-col border-r border-gray-100 md:border-none ${showChatMobile ? 'hidden md:flex' : 'flex'}`}>
                    <div className="p-4 border-b">
                        <h2 className="text-xl font-bold mb-4">Messages</h2>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                            <input
                                type="text"
                                placeholder="Search messages..."
                                className="w-full pl-9 pr-4 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                            />
                        </div>
                    </div>

                    <div className="flex-grow overflow-y-auto">
                        {conversations.map((chat) => (
                            <div
                                key={chat.id}
                                onClick={() => handleChatSelect(chat.id)}
                                className={`p-4 flex items-center gap-3 cursor-pointer hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-none ${activeChat === chat.id ? 'bg-purple-50 border-l-4 border-purple-600' : ''}`}
                            >
                                <div className="w-12 h-12 bg-gray-200 rounded-full flex-shrink-0 relative">
                                    {/* Mock Avatar */}
                                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                                </div>
                                <div className="flex-grow min-w-0">
                                    <div className="flex justify-between items-baseline">
                                        <h4 className={`text-sm truncate ${activeChat === chat.id ? 'font-bold text-gray-900' : 'font-semibold text-gray-700'}`}>{chat.name}</h4>
                                        <span className="text-xs text-gray-400">{chat.time}</span>
                                    </div>
                                    <p className={`text-xs truncate mt-0.5 ${chat.unread > 0 ? 'font-bold text-gray-900' : 'text-gray-500'}`}>{chat.lastMessage}</p>
                                </div>
                                {chat.unread > 0 && (
                                    <span className="bg-purple-600 text-white text-[10px] min-w-[20px] h-5 flex items-center justify-center rounded-full px-1">
                                        {chat.unread}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Chat Window */}
                <div className={`w-full md:w-2/3 bg-white md:rounded-xl shadow-sm overflow-hidden flex-col ${showChatMobile ? 'flex' : 'hidden md:flex'}`}>
                    {/* Header */}
                    <div className="p-3 md:p-4 border-b flex justify-between items-center bg-white sticky top-0 z-10 shadow-sm">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setShowChatMobile(false)}
                                className="md:hidden p-1 -ml-1 text-gray-500 hover:text-gray-900"
                            >
                                <ChevronLeft size={24} />
                            </button>
                            <div className="w-8 h-8 md:w-10 md:h-10 bg-gray-200 rounded-full" />
                            <div>
                                <h4 className="font-bold text-sm md:text-base">Sarah Jones</h4>
                                <p className="text-xs text-green-500 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span> Online</p>
                            </div>
                        </div>
                        <div className="flex gap-2 md:gap-4 text-gray-400">
                            <button className="p-2 hover:bg-gray-100 rounded-full hover:text-[var(--primary)] transition-colors"><Phone size={18} /></button>
                            <button className="p-2 hover:bg-gray-100 rounded-full hover:text-[var(--primary)] transition-colors"><Video size={18} /></button>
                            <button className="p-2 hover:bg-gray-100 rounded-full hover:text-[var(--primary)] transition-colors"><MoreVertical size={18} /></button>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-grow p-4 overflow-y-auto bg-gray-50 space-y-4">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.sender === 'Me' ? 'justify-end' : 'justify-start'}`}>
                                <div
                                    className={`max-w-[80%] md:max-w-[70%] px-4 py-2.5 rounded-2xl text-sm shadow-sm ${msg.sender === 'Me'
                                        ? 'bg-purple-600 text-white rounded-br-none'
                                        : 'bg-white border border-gray-100 text-gray-700 rounded-bl-none'
                                        }`}
                                >
                                    <p>{msg.text}</p>
                                    <span className={`text-[10px] block text-right mt-1 ${msg.sender === 'Me' ? 'text-white/70' : 'text-gray-400'}`}>
                                        {msg.time}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Input */}
                    <div className="p-3 md:p-4 bg-white border-t">
                        <div className="flex gap-2 items-center">
                            <input
                                type="text"
                                placeholder="Type a message..."
                                className="flex-grow px-4 py-2.5 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white transition-all text-sm md:text-base"
                            />
                            <button className="bg-purple-600 text-white p-2.5 rounded-full hover:bg-purple-700 transition-colors shadow-md hover:shadow-lg transform active:scale-95">
                                <Send size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MessagePage;
