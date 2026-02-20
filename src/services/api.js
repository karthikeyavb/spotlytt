const API_URL = 'http://localhost:5000/api';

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
            return res.json();
        },
        login: async (credentials) => {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify(credentials)
            });
            return res.json();
        },
        verify: async (token) => {
            const res = await fetch(`${API_URL}/auth/verify`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ token })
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
        }
    },
    users: {
        getProfile: async (id) => {
            const res = await fetch(`${API_URL}/users/${id}`, { headers: getHeaders() });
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
    }
};
