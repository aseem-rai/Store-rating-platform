import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth endpoints
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

// Store endpoints
export const storesAPI = {
  getAllStores: (params) => api.get('/stores', { params }),
  getOwnerStores: (params) => api.get('/stores/owner/my-stores', { params }),
  getOwnerRatings: (params) => api.get('/stores/owner/ratings', { params }),
  getStoreById: (id) => api.get(`/stores/${id}`),
  getUserRating: (storeId) => api.get(`/stores/${storeId}/my-rating`),
};

// Rating endpoints
export const ratingsAPI = {
  submitRating: (storeId, data) => api.post(`/ratings/${storeId}`, data),
  deleteRating: (ratingId) => api.delete(`/ratings/${ratingId}`),
};

// Admin endpoints
export const adminAPI = {
  getDashboardStats: () => api.get('/admin/stats/dashboard'),
  createUser: (data) => api.post('/admin/users', data),
  getAllUsers: (params) => api.get('/admin/users', { params }),
  createStore: (data) => api.post('/admin/stores', data),
  getAllStores: (params) => api.get('/admin/stores', { params }),
};

export default api;
