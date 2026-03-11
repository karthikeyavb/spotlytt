import React, { useState, useEffect, useRef } from 'react';
import { Search, Send, ArrowLeft, ChevronLeft, Plus, X, Smile } from 'lucide-react';
import Navbar from '../components/Navbar';
import { io } from 'socket.io-client';
import { api, SOCKET_URL } from '../services/api';
import EmojiPicker from 'emoji-picker-react';
import { getInitials } from '../utils/avatarUtils';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const MessagePage = () => {
    const { user } = useAuth(); // Assuming AuthContext provides user
    const navigate = useNavigate();
    const location = useLocation();
    const [activeChat, setActiveChat] = useState(null);
    const [showChatMobile, setShowChatMobile] = useState(false);
    const [conversations, setConversations] = useState([]);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");

    // New Chat State
    const [showNewChatModal, setShowNewChatModal] = useState(false);
    const [connections, setConnections] = useState([]);
    const [socket, setSocket] = useState(null);
    const messagesEndRef = useRef(null);
    const [onlineUsers, setOnlineUsers] = useState(new Set());
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    // Scroll to bottom
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Initialize Socket
    useEffect(() => {
        console.log('Initializing socket...');
        const newSocket = io(SOCKET_URL);
        setSocket(newSocket);

        newSocket.on('connect', () => {
            console.log('Socket connected:', newSocket.id);
            if (user?.id) {
                console.log('Emitting register_user for user:', user.id);
                newSocket.emit('register_user', user.id);
            }
        });

        return () => newSocket.close();
    }, [user]);

    // Socket Listeners
    useEffect(() => {
        if (!socket) return;

        socket.on('receive_message', (data) => {
            console.log("Received message:", data);

            // If chat is open, append message
            if (activeChat === data.conversation_id) {
                setMessages((prev) => [...prev, { ...data, sender: 'Them', time: 'Just now' }]);
            }

            // Update conversations list (last message)
            setConversations((prev) => prev.map(c => {
                if (c.id === data.conversation_id) {
                    return {
                        ...c,
                        lastMessage: data.content,
                        time: new Date(),
                        unread: activeChat === data.conversation_id ? 0 : (c.unread || 0) + 1
                    };
                }
                return c;
            }));
        });

        return () => {
            socket.off('receive_message');
        };
    }, [socket, activeChat]);

    // Fetch Connections
    useEffect(() => {
        if (user?.id) {
            const fetchConnections = async () => {
                try {
                    const data = await api.users.getConnections(user.id);
                    setConnections(data);
                } catch (error) {
                    console.error("Failed to fetch connections", error);
                }
            };
            fetchConnections();
        }
    }, [user]);

    useEffect(() => {
        if (user?.id) {
            const fetchConversations = async () => {
                try {
                    const data = await api.messages.getConversations(user.id);
                    if (Array.isArray(data)) {
                        setConversations(data);
                    } else {
                        console.error("Expected array for conversations, got:", data);
                        setConversations([]);
                    }
                } catch (error) {
                    console.error("Failed to fetch conversations", error);
                }
            };
            fetchConversations();
        }
    }, [user]);

    useEffect(() => {
        if (activeChat) {
            const fetchMessages = async () => {
                try {
                    const data = await api.messages.getMessages(activeChat);
                    setMessages(data);
                } catch (error) {
                    console.error("Failed to fetch messages", error);
                }
            };
            fetchMessages();
        }
    }, [activeChat]);

    const handleChatSelect = (id) => {
        setActiveChat(id);
        setShowChatMobile(true);
        if (socket) {
            console.log('Joining chat room:', id);
            socket.emit('join_room', id);
        }
    };

    const handleCreateChat = async (partnerId) => {
        try {
            const conversation = await api.messages.create(user.id, partnerId);

            // Check if already in list
            const existing = conversations.find(c => c.id === conversation.id);
            if (!existing) {
                // Fetch details to add to list properly or just reload
                const data = await api.messages.getConversations(user.id);
                setConversations(data);
            }

            setActiveChat(conversation.id);
            setShowNewChatModal(false);
            setShowChatMobile(true);
            if (socket) {
                socket.emit('join_room', conversation.id);
            }
        } catch (error) {
            console.error("Failed to create chat", error);
        }
    };

    useEffect(() => {
        if (location.state && location.state.createChatWith && user?.id) {
            handleCreateChat(location.state.createChatWith);
            // clear state to prevent re-triggering on remounts
            window.history.replaceState({}, document.title);
        }
    }, [location.state, user?.id]);

    const onEmojiClick = (emojiObject) => {
        setNewMessage(prev => prev + emojiObject.emoji);
        setShowEmojiPicker(false);
    };

    const handleSendMessage = async () => {
        if (!newMessage.trim() || !activeChat || !user) return;

        try {
            const msgData = {
                senderId: user.id,
                content: newMessage,
                room: activeChat // For socket
            };

            const sentMsg = await api.messages.send(activeChat, msgData);

            // Emit socket event (backend handles it too, but we can do it here if needed, 
            // lets rely on backend emitting receive_message to others, and we update local UI optimistically)

            // Actually, for self, we often just append locally
            setMessages([...messages, { ...sentMsg, sender: 'Me', time: 'Just now' }]);

            // Socket emission is handled by backend in this architecture to ensure persistence first
            // But we need to ensure the backend emits to the room.

            setNewMessage("");

            // Update conversation list
            setConversations((prev) => prev.map(c => {
                if (c.id === activeChat) {
                    return { ...c, lastMessage: newMessage, time: new Date() };
                }
                return c;
            }));

        } catch (error) {
            console.error("Failed to send message", error);
        }
    };

    return (
        <div className="h-[100dvh] flex flex-col bg-white md:bg-[var(--bg-gray)] font-sans fixed inset-0 overflow-hidden">
            <Navbar />

            <div className="flex-grow pt-20 md:pt-24 flex container mx-auto px-0 md:px-4 py-0 md:py-4 gap-4 h-full overflow-hidden">
                {/* Sidebar (Conversations List) */}
                <div className={`w-full md:w-1/3 bg-white md:rounded-xl shadow-sm overflow-hidden flex flex-col border-r border-gray-100 md:border-none ${showChatMobile ? 'hidden md:flex' : 'flex'}`}>
                    <div className="p-4 border-b">
                        <h2 className="text-xl font-extrabold text-gray-900">Messages</h2>
                        <button onClick={() => setShowNewChatModal(true)} className="p-2.5 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-all shadow-md active:scale-95">
                            <Plus size={20} />
                        </button>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search messages..."
                            className="w-full pl-9 pr-4 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                        />
                    </div>
                    <div className="flex-grow overflow-y-auto">
                        {conversations.map((chat) => (
                            <div
                                key={chat.id}
                                onClick={() => handleChatSelect(chat.id)}
                                className={`p-4 flex items-center gap-3 cursor-pointer hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-none ${activeChat === chat.id ? 'bg-purple-50 border-l-4 border-purple-600' : ''}`}
                            >
                                <div className="w-12 h-12 bg-gray-200 rounded-full flex-shrink-0 relative overflow-hidden">
                                    {chat.avatar ? (
                                        <img src={chat.avatar} alt={chat.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-purple-100 text-purple-600 font-bold">
                                            {getInitials({ name: chat.name })}
                                        </div>
                                    )}
                                </div>
                                <div className="flex-grow min-w-0">
                                    <div className="flex justify-between items-baseline">
                                        <h4 className={`text-sm truncate ${activeChat === chat.id ? 'font-bold text-gray-900' : 'font-semibold text-gray-700'}`}>{chat.name}</h4>
                                        <span className="text-xs text-gray-400">{new Date(chat.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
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
                <div className={`w-full md:w-2/3 bg-white md:rounded-xl shadow-sm overflow-hidden flex flex-col h-full ${showChatMobile ? 'flex' : 'hidden md:flex'}`}>
                    {activeChat ? (
                        <>
                            {/* Header */}
                            <div className="p-3 md:p-4 border-b flex justify-between items-center bg-white sticky top-0 z-10 shadow-sm">
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => setShowChatMobile(false)}
                                        className="md:hidden p-1 -ml-1 text-gray-500 hover:text-gray-900"
                                    >
                                        <ChevronLeft size={24} />
                                    </button>
                                    <div
                                        className="w-8 h-8 md:w-10 md:h-10 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-500 overflow-hidden cursor-pointer"
                                        onClick={() => {
                                            const chat = conversations.find(c => c.id === activeChat);
                                            if (chat && chat.partnerId) {
                                                navigate(`/${chat.partnerUsername || chat.partnerId}`);
                                            }
                                        }}
                                    >
                                        {conversations.find(c => c.id === activeChat)?.avatar ? (
                                            <img src={conversations.find(c => c.id === activeChat).avatar} alt="Profile" className="w-full h-full object-cover" />
                                        ) : (
                                            getInitials({ name: conversations.find(c => c.id === activeChat)?.name || 'U' })
                                        )}
                                    </div>
                                    <div>
                                        <h4
                                            className="font-bold text-sm md:text-base cursor-pointer hover:underline"
                                            onClick={() => {
                                                const chat = conversations.find(c => c.id === activeChat);
                                                if (chat && chat.partnerId) {
                                                    navigate(`/${chat.partnerUsername || chat.partnerId}`);
                                                }
                                            }}
                                        >
                                            {conversations.find(c => c.id === activeChat)?.name}
                                        </h4>
                                        {(() => {
                                            const chat = conversations.find(c => c.id === activeChat);
                                            // Identify the OTHER participant ID. 
                                            // The conversation object from backend currently flattens participant info into 'name' and 'avatar'.
                                            // We need the ID of the other person to check online status.
                                            // Ensure getConversations returns participant ID or we can infer it.
                                            // The backend messageController explicitly attached partnerId now:
                                            const isOnline = chat?.partnerId && onlineUsers.has(chat.partnerId);



                                            return (
                                                <p className={`text-xs flex items-center gap-1 ${isOnline ? 'text-green-500' : 'text-gray-400'}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                                                    {isOnline ? 'Online' : 'Offline'}
                                                </p>
                                            );
                                        })()}
                                    </div>
                                </div>
                                <div className="flex gap-2 md:gap-4 text-gray-400">
                                </div>
                            </div>

                            {/* Messages */}
                            <div className="flex-grow p-4 overflow-y-auto bg-gray-50 space-y-4">
                                {messages.map((msg, index) => (
                                    <div key={msg.id || index} className={`flex ${msg.sender_id === user?.id || msg.sender === 'Me' ? 'justify-end' : 'justify-start'}`}>
                                        <div
                                            className={`max-w-[80%] md:max-w-[70%] px-4 py-2.5 rounded-2xl text-sm shadow-sm ${msg.sender_id === user?.id || msg.sender === 'Me'
                                                ? 'bg-purple-600 text-white rounded-br-none'
                                                : 'bg-white border border-gray-100 text-gray-700 rounded-bl-none'
                                                }`}
                                        >
                                            <p>{msg.content}</p>
                                            <span className={`text-[10px] block text-right mt-1 ${msg.sender_id === user?.id || msg.sender === 'Me' ? 'text-white/70' : 'text-gray-400'}`}>
                                                {msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : msg.time}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input */}
                            <div className="p-3 md:p-4 bg-white border-t">
                                <div className="flex gap-2 items-center relative">
                                    <button
                                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                        className="p-2 text-gray-500 hover:text-purple-600 transition-colors"
                                    >
                                        <Smile size={24} />
                                    </button>
                                    {showEmojiPicker && (
                                        <div className="absolute bottom-12 left-0 z-50">
                                            <EmojiPicker onEmojiClick={onEmojiClick} />
                                        </div>
                                    )}
                                    <input
                                        type="text"
                                        placeholder="Type a message..."
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                        className="flex-grow px-4 py-2.5 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-600 focus:bg-white transition-all text-sm md:text-base"
                                    />
                                    <button
                                        onClick={handleSendMessage}
                                        className="bg-purple-600 text-white p-2.5 rounded-full hover:bg-purple-700 transition-colors shadow-md hover:shadow-lg transform active:scale-95"
                                    >
                                        <Send size={18} />
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-grow flex items-center justify-center text-gray-400">
                            Select a conversation to start chatting
                        </div>
                    )}
                </div>
            </div>

            {/* New Chat Modal */}
            {showNewChatModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md max-h-[80vh] flex flex-col shadow-2xl">
                        <div className="p-4 border-b flex justify-between items-center">
                            <h3 className="font-bold text-lg">New Message</h3>
                            <button onClick={() => setShowNewChatModal(false)} className="p-1 hover:bg-gray-100 rounded-full">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-4 flex-grow overflow-y-auto">
                            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Suggested (Connections)</h4>
                            {connections.length > 0 ? (
                                <div className="space-y-2">
                                    {connections.map(conn => (
                                        <div
                                            key={conn.id}
                                            onClick={() => handleCreateChat(conn.id)}
                                            className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-xl cursor-pointer transition-colors"
                                        >
                                            <div className="w-10 h-10 bg-gray-200 rounded-full overflow-hidden">
                                                {conn.avatar_url ? (
                                                    <img src={conn.avatar_url} alt={conn.full_name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center bg-purple-100 text-purple-600 font-bold">
                                                        {getInitials(conn)}
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm text-gray-900">{conn.full_name}</p>
                                                <p className="text-xs text-gray-500 truncate">{conn.headline || "No headline"}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-center text-gray-500 py-8">No connections found. Follow people to chat with them!</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MessagePage;
