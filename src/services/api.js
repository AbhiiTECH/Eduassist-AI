import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Interceptor to attach Bearer JWT Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('eduassist_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor for standard error formatting
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('eduassist_token');
    }
    return Promise.reject(error);
  }
);

// Authentication APIs
export const authApi = {
  login: (credentials) => api.post('/api/auth/login', credentials),
  register: (userData) => api.post('/api/auth/register', userData),
  getMe: () => api.get('/api/auth/me'),
};

// Chat & RAG APIs
export const chatApi = {
  getSessions: () => api.get('/api/chats'),
  createSession: (title) => api.post('/api/chats', { title }),
  getSessionById: (id) => api.get(`/api/chats/${id}`),
  renameSession: (id, title) => api.put(`/api/chats/${id}`, { title }),
  getMessages: (id) => api.get(`/api/chats/${id}/messages`),
  deleteSession: (id) => api.delete(`/api/chats/${id}`),
  query: (queryText, sessionId) =>
    api.post('/api/chat/query', { query: queryText, session_id: sessionId }),
};

// Documents APIs
export const documentApi = {
  getDocuments: (category) => api.get('/api/documents', { params: { category } }),
  searchDocuments: (query, category) => api.get('/api/documents/search', { params: { query, category } }),
  getDocumentById: (id) => api.get(`/api/documents/${id}`),
  uploadDocument: (formData) => api.post('/api/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  reprocessDocument: (id) => api.post(`/api/documents/${id}/reprocess`),
  deleteDocument: (id) => api.delete(`/api/documents/${id}`),
};

// Notices APIs
export const noticeApi = {
  getNotices: (category) => api.get('/api/notices', { params: { category } }),
  getNoticeById: (id) => api.get(`/api/notices/${id}`),
};

// Dashboard & Profile APIs
export const dashboardApi = {
  getDashboard: () => api.get('/api/dashboard'),
};

export const profileApi = {
  getProfile: () => api.get('/api/profile'),
  updateProfile: (profileData) => api.put('/api/profile', profileData),
};

export default api;
