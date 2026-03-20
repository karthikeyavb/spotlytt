const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Helper to get the stored admin token
const getAdminHeaders = () => {
    const token = localStorage.getItem('spotlytt_admin_token');
    return {
        'Content-Type': 'application/json',
        ...(token ? { 'x-admin-token': token } : {}),
    };
};

export const adminApi = {
    login: async (password) => {
        const response = await fetch(`${API_URL}/admin/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password }),
        });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to login as admin');
        }
        const data = await response.json();
        // Store the admin token for subsequent authenticated requests
        if (data.success && data.token) {
            localStorage.setItem('spotlytt_admin_token', data.token);
        }
        return data;
    },

    getLaunchAnalytics: async () => {
        const response = await fetch(`${API_URL}/admin/analytics/launch`, {
            headers: getAdminHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch launch analytics');
        return await response.json();
    },

    getPhase2Analytics: async () => {
        const response = await fetch(`${API_URL}/admin/analytics/phase2`, {
            headers: getAdminHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch phase 2 analytics');
        return await response.json();
    },

    getDailyGrowthData: async (days = 14) => {
        const response = await fetch(`${API_URL}/admin/analytics/growth?days=${days}`, {
            headers: getAdminHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch growth data');
        return await response.json();
    },

    getHourlyActivity: async () => {
        const response = await fetch(`${API_URL}/admin/analytics/hourly`, {
            headers: getAdminHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch hourly activity');
        return await response.json();
    },

    getAllContent: async () => {
        const response = await fetch(`${API_URL}/admin/content`, {
            headers: getAdminHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch content');
        return await response.json();
    },

    deleteContent: async (id) => {
        const response = await fetch(`${API_URL}/admin/content/${id}`, {
            method: 'DELETE',
            headers: getAdminHeaders(),
        });
        if (!response.ok) throw new Error('Failed to delete content');
        return await response.json();
    },

    flagContent: async (id) => {
        const response = await fetch(`${API_URL}/admin/content/${id}/flag`, {
            method: 'POST',
            headers: getAdminHeaders(),
        });
        if (!response.ok) throw new Error('Failed to flag content');
        return await response.json();
    }
};
