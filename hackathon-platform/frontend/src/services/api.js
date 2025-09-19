import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Store for auth token refresh
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  
  failedQueue = [];
};

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Check if error is due to expired token
    if (error.response?.status === 401 && error.response?.data?.code === 'TOKEN_EXPIRED' && !originalRequest._retry) {
      if (isRefreshing) {
        // If already refreshing, queue the request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        }).catch(err => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('refreshToken');
      
      if (!refreshToken) {
        // No refresh token, redirect to login
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(error);
      }

      try {
        // Attempt to refresh token
        const response = await axios.post(
          `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/refresh-token`,
          { refreshToken }
        );

        const { token: newToken, refreshToken: newRefreshToken } = response.data.data;
        
        // Update stored tokens
        localStorage.setItem('token', newToken);
        localStorage.setItem('refreshToken', newRefreshToken);
        
        // Update axios headers
        api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
        
        isRefreshing = false;
        processQueue(null, newToken);
        
        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
        
      } catch (refreshError) {
        isRefreshing = false;
        processQueue(refreshError, null);
        
        // Refresh failed, clear auth data and redirect
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// API methods
const apiMethods = {
  // Generic methods
  get: (url, config = {}) => api.get(url, config),
  post: (url, data = {}, config = {}) => api.post(url, data, config),
  put: (url, data = {}, config = {}) => api.put(url, data, config),
  patch: (url, data = {}, config = {}) => api.patch(url, data, config),
  delete: (url, config = {}) => api.delete(url, config),

  // Set auth token
  setAuthToken: (token) => {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  },

  // Clear auth token
  clearAuthToken: () => {
    delete api.defaults.headers.common['Authorization'];
  },

  // Upload file
  uploadFile: (url, formData, config = {}) => {
    return api.post(url, formData, {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config.headers,
      },
    });
  },

  // Download file
  downloadFile: (url, config = {}) => {
    return api.get(url, {
      ...config,
      responseType: 'blob',
    });
  },
};

// Auth API
export const authAPI = {
  login: (credentials) => apiMethods.post('/auth/login', credentials),
  register: (userData) => apiMethods.post('/auth/register', userData),
  logout: () => apiMethods.post('/auth/logout'),
  refreshToken: (refreshToken) => apiMethods.post('/auth/refresh-token', { refreshToken }),
  getProfile: () => apiMethods.get('/auth/me'),
  updateProfile: (userData) => apiMethods.put('/auth/profile', userData),
  verifyEmail: (token) => apiMethods.post(`/auth/verify-email/${token}`),
  resendVerification: (email) => apiMethods.post('/auth/resend-verification', { email }),
  forgotPassword: (email) => apiMethods.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => apiMethods.post(`/auth/reset-password/${token}`, { password }),
};

// Teams API
export const teamsAPI = {
  getTeams: (params = {}) => apiMethods.get('/teams', { params }),
  getTeam: (id) => apiMethods.get(`/teams/${id}`),
  createTeam: (teamData) => apiMethods.post('/teams', teamData),
  updateTeam: (id, teamData) => apiMethods.put(`/teams/${id}`, teamData),
  deleteTeam: (id) => apiMethods.delete(`/teams/${id}`),
  joinTeam: (teamCode) => apiMethods.post('/teams/join', { teamCode }),
  leaveTeam: (teamId) => apiMethods.post(`/teams/${teamId}/leave`),
  inviteToTeam: (teamId, email) => apiMethods.post(`/teams/${teamId}/invite`, { email }),
  removeMember: (teamId, userId) => apiMethods.delete(`/teams/${teamId}/members/${userId}`),
  getTeamSubmission: (teamId) => apiMethods.get(`/teams/${teamId}/submission`),
};

// Submissions API
export const submissionsAPI = {
  getSubmissions: (params = {}) => apiMethods.get('/submissions', { params }),
  getSubmission: (id) => apiMethods.get(`/submissions/${id}`),
  createSubmission: (submissionData) => apiMethods.post('/submissions', submissionData),
  updateSubmission: (id, submissionData) => apiMethods.put(`/submissions/${id}`, submissionData),
  deleteSubmission: (id) => apiMethods.delete(`/submissions/${id}`),
  submitFinal: (id) => apiMethods.post(`/submissions/${id}/submit`),
  executeCode: (codeData) => apiMethods.post('/submissions/execute', codeData),
  getTopSubmissions: (limit = 10, theme = null) => apiMethods.get('/submissions/top', { params: { limit, theme } }),
  likeSubmission: (id) => apiMethods.post(`/submissions/${id}/like`),
};

// Announcements API
export const announcementsAPI = {
  getAnnouncements: (params = {}) => apiMethods.get('/announcements', { params }),
  getAnnouncement: (id) => apiMethods.get(`/announcements/${id}`),
  createAnnouncement: (announcementData) => apiMethods.post('/announcements', announcementData),
  updateAnnouncement: (id, announcementData) => apiMethods.put(`/announcements/${id}`, announcementData),
  deleteAnnouncement: (id) => apiMethods.delete(`/announcements/${id}`),
  markAsRead: (id) => apiMethods.post(`/announcements/${id}/read`),
  getUrgentAnnouncements: () => apiMethods.get('/announcements/urgent'),
};

// Judging API
export const judgingAPI = {
  getSubmissionsToJudge: (params = {}) => apiMethods.get('/judge/submissions', { params }),
  submitScore: (submissionId, scoreData) => apiMethods.post(`/judge/submissions/${submissionId}/score`, scoreData),
  getJudgingStats: () => apiMethods.get('/judge/stats'),
  exportResults: () => apiMethods.get('/judge/export', { responseType: 'blob' }),
};

// Admin API
export const adminAPI = {
  getUsers: (params = {}) => apiMethods.get('/admin/users', { params }),
  getUser: (id) => apiMethods.get(`/admin/users/${id}`),
  updateUser: (id, userData) => apiMethods.put(`/admin/users/${id}`, userData),
  deleteUser: (id) => apiMethods.delete(`/admin/users/${id}`),
  getStats: () => apiMethods.get('/admin/stats'),
  getSystemHealth: () => apiMethods.get('/admin/health'),
  exportData: (type) => apiMethods.get(`/admin/export/${type}`, { responseType: 'blob' }),
};

// Leaderboard API
export const leaderboardAPI = {
  getLeaderboard: (params = {}) => apiMethods.get('/leaderboard', { params }),
  getTeamRanking: (teamId) => apiMethods.get(`/leaderboard/team/${teamId}`),
};

// Schedule API
export const scheduleAPI = {
  getEvents: () => apiMethods.get('/schedule/events'),
  getEvent: (id) => apiMethods.get(`/schedule/events/${id}`),
  createEvent: (eventData) => apiMethods.post('/schedule/events', eventData),
  updateEvent: (id, eventData) => apiMethods.put(`/schedule/events/${id}`, eventData),
  deleteEvent: (id) => apiMethods.delete(`/schedule/events/${id}`),
  addToCalendar: (eventId) => apiMethods.post(`/schedule/events/${eventId}/calendar`),
};

// Error handling utilities
export const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error status
    const { status, data } = error.response;
    
    switch (status) {
      case 400:
        return data.message || 'Bad request';
      case 401:
        return 'Authentication required';
      case 403:
        return 'Access denied';
      case 404:
        return 'Resource not found';
      case 409:
        return data.message || 'Conflict';
      case 429:
        return 'Too many requests. Please try again later.';
      case 500:
        return 'Internal server error. Please try again.';
      default:
        return data.message || 'An error occurred';
    }
  } else if (error.request) {
    // Network error
    return 'Network error. Please check your connection.';
  } else {
    // Other error
    return error.message || 'An unexpected error occurred';
  }
};

export default apiMethods;