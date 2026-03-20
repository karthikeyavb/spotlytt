const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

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
        return await response.json();
    },

    getLaunchAnalytics: async () => {
        const response = await fetch(`${API_URL}/admin/analytics/launch`);
        if (!response.ok) throw new Error('Failed to fetch launch analytics');
        return await response.json();
    },

    getPhase2Analytics: async () => {
        const response = await fetch(`${API_URL}/admin/analytics/phase2`);
        if (!response.ok) throw new Error('Failed to fetch phase 2 analytics');
        return await response.json();
    },

    getDailyGrowthData: async (days = 14) => {
        const response = await fetch(`${API_URL}/admin/analytics/growth?days=${days}`);
        if (!response.ok) throw new Error('Failed to fetch growth data');
        return await response.json();
    },

    getHourlyActivity: async () => {
        const response = await fetch(`${API_URL}/admin/analytics/hourly`);
        if (!response.ok) throw new Error('Failed to fetch hourly activity');
        return await response.json();
    },

    getAllContent: async () => {
        const response = await fetch(`${API_URL}/admin/content`);
        if (!response.ok) throw new Error('Failed to fetch content');
        return await response.json();
    },

    deleteContent: async (id) => {
        const response = await fetch(`${API_URL}/admin/content/${id}`, {
            method: 'DELETE',
        });
        if (!response.ok) throw new Error('Failed to delete content');
        return await response.json();
    },

    flagContent: async (id) => {
        const response = await fetch(`${API_URL}/admin/content/${id}/flag`, {
            method: 'POST',
        });
        if (!response.ok) throw new Error('Failed to flag content');
        return await response.json();
    }
};
