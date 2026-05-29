import axios from 'axios';

/**
 * Pre-configured Axios instance for the LendIt API.
 * All requests are routed through Vite's dev proxy (/api → http://localhost:5000)
 * so no CORS issues during development. In production, set VITE_API_BASE_URL.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// --- Request Interceptor: Attach JWT token if present ---
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('lendit_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --- Response Interceptor: Handle 401 globally ---
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('lendit_token');
      localStorage.removeItem('lendit_user');
      // Redirect to login if token expires mid-session
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
