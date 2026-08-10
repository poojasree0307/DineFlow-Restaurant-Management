import axios from 'axios';

// Single Axios instance - base URL comes from environment (no hardcoded localhost in prod)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT to every request automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('lt_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Centralized response error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const token = localStorage.getItem('lt_token');
      if (token && !window.location.pathname.startsWith('/login')) {
        localStorage.removeItem('lt_token');
        localStorage.removeItem('lt_user');
        if (!window.location.pathname.startsWith('/admin')) {
          window.dispatchEvent(new Event('lt_auth_expired'));
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
