import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check local storage for persisted user
        const storedUser = localStorage.getItem('spotlight_user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (credentials) => {
        try {
            const data = await api.auth.login(credentials);
            if (data.user) {
                setUser(data.user);
                localStorage.setItem('spotlight_user', JSON.stringify(data.user));
                return { success: true };
            } else {
                return { success: false, error: data.message || 'Login failed' };
            }
        } catch (error) {
            console.error(error);
            return { success: false, error: 'Network error' };
        }
    };

    const register = async (userData) => {
        try {
            const data = await api.auth.register(userData);
            if (data.user) {
                // Optionally auto-login or just return success
                return { success: true };
            } else {
                return { success: false, error: data.message || 'Registration failed' };
            }
        } catch (error) {
            console.error(error);
            return { success: false, error: 'Network error' };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('spotlight_user');
    };

    const updateUser = async (updates) => {
        // Optimistic update
        const updatedUser = { ...user, ...updates };
        setUser(updatedUser);
        localStorage.setItem('spotlight_user', JSON.stringify(updatedUser));

        // Sync with backend
        if (user && user.id) {
            try {
                await api.users.updateProfile(user.id, updates);
            } catch (error) {
                console.error("Failed to sync profile update", error);
            }
        }
    };

    const value = {
        user,
        login,
        register,
        logout,
        updateUser,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
