import React, { createContext, useContext, useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { api } from '../services/api';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [socket, setSocket] = useState(null);

    const unreadCount = notifications.filter(n => !n.is_read).length;

    const fetchNotifications = async () => {
        if (!user?.id) return;
        try {
            const data = await api.notifications.getNotifications(user.id);
            if (Array.isArray(data)) {
                setNotifications(data);
            }
        } catch (err) {
            console.error('Failed to fetch notifications:', err);
        }
    };

    useEffect(() => {
        if (user?.id) {
            fetchNotifications();

            // Setup Socket
            const newSocket = io('http://localhost:5000');
            setSocket(newSocket);

            newSocket.on('connect', () => {
                newSocket.emit('register_user', user.id);
            });

            newSocket.on('new_notification', (data) => {
                console.log('Received real-time notification:', data);
                setNotifications(prev => [data, ...prev]);
            });

            return () => newSocket.close();
        } else {
            setNotifications([]);
            if (socket) {
                socket.close();
                setSocket(null);
            }
        }
    }, [user?.id]);

    // Delete a single notification from DB and remove from UI
    const dismissNotification = async (id) => {
        try {
            await api.notifications.deleteNotification(id);
            setNotifications(prev => prev.filter(n => n.id !== id));
        } catch (err) {
            console.error('Failed to delete notification:', err);
        }
    };

    // Delete all notifications from DB and clear UI
    const clearAllNotifications = async () => {
        if (!user?.id) return;
        try {
            await api.notifications.deleteAllNotifications(user.id);
            setNotifications([]);
        } catch (err) {
            console.error('Failed to delete all notifications:', err);
        }
    };

    return (
        <NotificationContext.Provider value={{
            notifications,
            unreadCount,
            dismissNotification,
            clearAllNotifications,
            fetchNotifications
        }}>
            {children}
        </NotificationContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useNotifications = () => useContext(NotificationContext);
