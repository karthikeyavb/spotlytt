import React, { createContext, useState, useContext, useEffect } from 'react';
import { adminApi } from '../services/adminApi';

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
    const [isAdminState, setIsAdminState] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Hydrate from localStorage
        const storedAdminSession = localStorage.getItem('spotlytt_admin_authenticated');
        if (storedAdminSession === 'true') {
            setIsAdminState(true);
        }
        setLoading(false);
    }, []);

    const loginAdmin = async (password) => {
        try {
            const res = await adminApi.login(password);
            if (res.success) {
                setIsAdminState(true);
                localStorage.setItem('spotlytt_admin_authenticated', 'true');
                return { success: true };
            }
            return { success: false, message: 'Invalid Admin Credentials' };
        } catch (error) {
            console.error("Admin Auth Error:", error);
            return { success: false, message: error.message };
        }
    };

    const logoutAdmin = () => {
        setIsAdminState(false);
        localStorage.removeItem('spotlytt_admin_authenticated');
        localStorage.removeItem('spotlytt_admin_token');
    };

    return (
        <AdminAuthContext.Provider value={{ isAdmin: isAdminState, loginAdmin, logoutAdmin, loading }}>
            {children}
        </AdminAuthContext.Provider>
    );
};

export const useAdminAuth = () => {
    const context = useContext(AdminAuthContext);
    if (!context) {
        throw new Error("useAdminAuth must be used within an AdminAuthProvider");
    }
    return context;
};
