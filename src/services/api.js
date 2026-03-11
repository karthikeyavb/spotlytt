const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const SOCKET_URL = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000';

const getHeaders = () => {
    // In a real app, retrieve token from localStorage
    // const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        // 'Authorization': `Bearer ${token}`
    };
};

export const api = {
    auth: {
        register: async (userData) => {
            const res = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(userData)
            });
            const data = await res.json();
            if (!res.ok) {
                return { message: data.message || 'Registration failed', error: data.error };
            }
            return data;
        },
        login: async (credentials) => {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(credentials)
            });
            const data = await res.json();
            if (!res.ok) {
                return { message: data.message || 'Login failed' };
            }
            return data;
        },
        verify: async (token) => {
            const res = await fetch(`${API_URL}/auth/verify`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ token })
            });
            const data = await res.json();
            if (!res.ok) {
                return { message: data.message || 'Verification failed' };
            }
            return data;
        },
        changePassword: async (userId, currentPassword, newPassword) => {
            const res = await fetch(`${API_URL}/auth/change-password`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ userId, currentPassword, newPassword })
            });
            return res.json();
        },
        forgotPassword: async (email) => {
            const res = await fetch(`${API_URL}/auth/forgot-password`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ email })
            });
            const data = await res.json();
            if (!res.ok) {
                return { error: data.message || 'Failed to send reset code' };
            }
            return data;
        },
        verifyResetOtp: async (email, otp) => {
            const res = await fetch(`${API_URL}/auth/verify-reset-otp`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ email, otp })
            });
            const data = await res.json();
            if (!res.ok) {
                return { error: data.message || 'OTP verification failed' };
            }
            return data;
        },
        resetPassword: async (email, otp, newPassword) => {
            const res = await fetch(`${API_URL}/auth/reset-password`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ email, otp, newPassword })
            });
            const data = await res.json();
            if (!res.ok) {
                return { error: data.message || 'Password reset failed' };
            }
            return data;
        },
        sendOtp: async (payload) => {
            const res = await fetch(`${API_URL}/auth/send-otp`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(payload)
            });
            return res.json();
        }
    },
    posts: {
        getAll: async () => {
            const res = await fetch(`${API_URL}/posts`, { headers: getHeaders() });
            return res.json();
        },
        getUserPosts: async (userId) => {
            const res = await fetch(`${API_URL}/posts/user/${userId}?_t=${Date.now()}`, { headers: getHeaders() });
            return res.json();
        },
        create: async (postData) => {
            const res = await fetch(`${API_URL}/posts`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(postData)
            });
            if (!res.ok) {
                const text = await res.text();
                throw new Error(`API Error ${res.status}: ${text.substring(0, 100)}...`);
            }
            return res.json();
        },
        delete: async (postId, userId) => {
            const res = await fetch(`${API_URL}/posts/${postId}?userId=${userId}`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            if (!res.ok) {
                const text = await res.text();
                // Try parsing JSON error if possible
                try {
                    const json = JSON.parse(text);
                    throw new Error(json.message || `API Error ${res.status}`);
                } catch (e) {
                    throw new Error(`API Error ${res.status}: ${text}`);
                }
            }
            return res.json();
        },
        like: async (postId, userId) => {
            const res = await fetch(`${API_URL}/posts/${postId}/like`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ userId })
            });
            return res.json();
        },
        getComments: async (postId) => {
            const res = await fetch(`${API_URL}/posts/${postId}/comments`, { headers: getHeaders() });
            return res.json();
        },
        addComment: async (postId, userId, content) => {
            const res = await fetch(`${API_URL}/posts/${postId}/comments`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ userId, content })
            });
            return res.json();
        },
        incrementViews: async (postId, userId = null) => {
            const options = {
                method: 'POST',
                headers: getHeaders()
            };
            if (userId) {
                options.body = JSON.stringify({ userId });
            }
            const res = await fetch(`${API_URL}/posts/${postId}/view`, options);
            return res.json();
        }
    },
    users: {
        getProfile: async (id) => {
            const res = await fetch(`${API_URL}/users/${id}`, { headers: getHeaders() });
            return res.json();
        },
        getProfileByUsername: async (username) => {
            const res = await fetch(`${API_URL}/users/username/${username}`, { headers: getHeaders() });
            if (!res.ok) {
                return null;
            }
            return res.json();
        },
        updateProfile: async (id, data) => {
            const res = await fetch(`${API_URL}/users/${id}`, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify(data)
            });
            return res.json();
        },
        follow: async (id, followerId) => {
            const res = await fetch(`${API_URL}/users/${id}/follow`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ followerId })
            });
            return res.json();
        },
        unfollow: async (id, followerId) => {
            const res = await fetch(`${API_URL}/users/${id}/follow?followerId=${followerId}`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            return res.json();
        },

        getFollowStatus: async (id, followerId) => {
            const res = await fetch(`${API_URL}/users/${id}/follow-status?followerId=${followerId}`, { headers: getHeaders() });
            return res.json();
        },
        getAll: async (currentUserId) => {
            const res = await fetch(`${API_URL}/users?currentUserId=${currentUserId}`, { headers: getHeaders() });
            return res.json();
        },
        getFollowRequests: async (id) => {
            const res = await fetch(`${API_URL}/users/${id}/follow-requests`, { headers: getHeaders() });
            return res.json();
        },
        respondToFollowRequest: async (id, followerId, action) => {
            const res = await fetch(`${API_URL}/users/${id}/follow-request`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ followerId, action })
            });
            return res.json();
        },
        getConnections: async (id) => {
            const res = await fetch(`${API_URL}/users/${id}/connections`, { headers: getHeaders() });
            return res.json();
        }
    },

    jobs: {
        getAll: async () => {
            const res = await fetch(`${API_URL}/jobs`, { headers: getHeaders() });
            return res.json();
        },
        apply: async (jobId, applicationData) => {
            const res = await fetch(`${API_URL}/jobs/${jobId}/apply`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(applicationData)
            });
            return res.json();
        }
    },
    messages: {
        getConversations: async (userId) => {
            const res = await fetch(`${API_URL}/messages?userId=${userId}`, { headers: getHeaders() });
            if (!res.ok) throw new Error("Failed to load conversations");
            return res.json();
        },
        getMessages: async (conversationId) => {
            const res = await fetch(`${API_URL}/messages/${conversationId}/messages`, { headers: getHeaders() });
            return res.json();
        },
        send: async (conversationId, messageData) => {
            const res = await fetch(`${API_URL}/messages/${conversationId}`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(messageData)
            });
            return res.json();
        },
        create: async (participant1Id, participant2Id) => {
            const res = await fetch(`${API_URL}/messages`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ participant1Id, participant2Id })
            });
            return res.json();
        }
    },
    account: {
        submitQuery: async (userId, userEmail, subject, message) => {
            const res = await fetch(`${API_URL}/account/submit-query`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ userId, userEmail, subject, message })
            });
            return res.json();
        },
        deleteAccount: async (userId, email, password) => {
            const res = await fetch(`${API_URL}/account/delete-account`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ userId, email, password })
            });
            return res.json();
        }
    },
    contact: {
        send: async (details) => {
            const res = await fetch(`${API_URL}/contact`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(details)
            });
            return res.json();
        }
    },
    notifications: {
        getNotifications: async (userId) => {
            const res = await fetch(`${API_URL}/notifications/${userId}`, { headers: getHeaders() });
            return res.json();
        },
        markAsRead: async (id) => {
            const res = await fetch(`${API_URL}/notifications/${id}/read`, {
                method: 'PUT',
                headers: getHeaders()
            });
            return res.json();
        },
        markAllAsRead: async (userId) => {
            const res = await fetch(`${API_URL}/notifications/${userId}/read-all`, {
                method: 'PUT',
                headers: getHeaders()
            });
            return res.json();
        },
        deleteNotification: async (id) => {
            const res = await fetch(`${API_URL}/notifications/${id}`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            return res.json();
        },
        deleteAllNotifications: async (userId) => {
            const res = await fetch(`${API_URL}/notifications/${userId}/delete-all`, {
                method: 'DELETE',
                headers: getHeaders()
            });
            return res.json();
        }
    }
};
