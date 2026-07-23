const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('km_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (response) => {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }
  return data;
};

export const api = {
  // Auth API
  auth: {
    login: async (email, password) => {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ email, password }),
      });
      return handleResponse(response);
    },

    register: async (userData) => {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(userData),
      });
      return handleResponse(response);
    },

    sync: async (firebaseData) => {
      const response = await fetch(`${API_BASE_URL}/auth/sync`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(firebaseData),
      });
      return handleResponse(response);
    },

    logout: async () => {
      const response = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    getProfile: async () => {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    updateProfile: async (profileData) => {
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(profileData),
      });
      return handleResponse(response);
    },
  },

  // Communities API
  communities: {
    list: async (filters = {}) => {
      const queryParams = new URLSearchParams(filters).toString();
      const response = await fetch(`${API_BASE_URL}/communities?${queryParams}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    get: async (id) => {
      const response = await fetch(`${API_BASE_URL}/communities/${id}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    create: async (communityData) => {
      const response = await fetch(`${API_BASE_URL}/communities`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(communityData),
      });
      return handleResponse(response);
    },

    update: async (id, data) => {
      const response = await fetch(`${API_BASE_URL}/communities/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(response);
    },

    delete: async (id) => {
      const response = await fetch(`${API_BASE_URL}/communities/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    join: async (id) => {
      const response = await fetch(`${API_BASE_URL}/communities/${id}/join`, {
        method: 'POST',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    leave: async (id) => {
      const response = await fetch(`${API_BASE_URL}/communities/${id}/leave`, {
        method: 'POST',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    postDiscussion: async (id, content) => {
      const response = await fetch(`${API_BASE_URL}/communities/${id}/discussions`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ content })
      });
      return handleResponse(response);
    },
  },

  // Activities API
  activities: {
    list: async (filters = {}) => {
      const queryParams = new URLSearchParams(filters).toString();
      const response = await fetch(`${API_BASE_URL}/activities?${queryParams}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    get: async (id) => {
      const response = await fetch(`${API_BASE_URL}/activities/${id}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    create: async (activityData) => {
      const response = await fetch(`${API_BASE_URL}/activities`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(activityData),
      });
      return handleResponse(response);
    },

    update: async (id, data) => {
      const response = await fetch(`${API_BASE_URL}/activities/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(response);
    },

    delete: async (id) => {
      const response = await fetch(`${API_BASE_URL}/activities/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    join: async (id) => {
      const response = await fetch(`${API_BASE_URL}/activities/${id}/join`, {
        method: 'POST',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    leave: async (id) => {
      const response = await fetch(`${API_BASE_URL}/activities/${id}/leave`, {
        method: 'POST',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    complete: async (id) => {
      const response = await fetch(`${API_BASE_URL}/activities/${id}/complete`, {
        method: 'POST',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    getRecommendations: async () => {
      const response = await fetch(`${API_BASE_URL}/activities/recommendations`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },
  },

  // User API
  user: {
    dashboard: async () => {
      const response = await fetch(`${API_BASE_URL}/user/dashboard`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    communities: async () => {
      const response = await fetch(`${API_BASE_URL}/user/communities`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    activities: async () => {
      const response = await fetch(`${API_BASE_URL}/user/activities`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    history: async () => {
      const response = await fetch(`${API_BASE_URL}/user/history`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    stats: async (uid) => {
      const response = await fetch(`${API_BASE_URL}/user/stats/${uid}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },
  },

  // Impact API
  impact: {
    stats: async () => {
      const response = await fetch(`${API_BASE_URL}/impact/stats`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    timeline: async () => {
      const response = await fetch(`${API_BASE_URL}/impact/timeline`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    leaderboard: async () => {
      const response = await fetch(`${API_BASE_URL}/impact/leaderboard`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },
  },

  // NGO API
  ngo: {
    getStats: async () => {
      const response = await fetch(`${API_BASE_URL}/ngo/dashboard-stats`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    getVolunteers: async () => {
      const response = await fetch(`${API_BASE_URL}/ngo/volunteers`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    approveVolunteer: async (approvalData) => {
      const response = await fetch(`${API_BASE_URL}/ngo/approve-volunteer`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(approvalData),
      });
      return handleResponse(response);
    },
  },

  // Leaderboard API
  leaderboard: {
    getRankings: async () => {
      const response = await fetch(`${API_BASE_URL}/leaderboard`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },
  },

  // Notifications API
  notifications: {
    list: async () => {
      const response = await fetch(`${API_BASE_URL}/notifications`, {
        method: 'GET',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    markAllRead: async () => {
      const response = await fetch(`${API_BASE_URL}/notifications/read`, {
        method: 'PUT',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },

    markRead: async (id) => {
      const response = await fetch(`${API_BASE_URL}/notifications/${id}/read`, {
        method: 'PUT',
        headers: getHeaders(),
      });
      return handleResponse(response);
    },
  },
};
