import axios from 'axios';
import toast from 'react-hot-toast';

const rawBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
export const API_BASE_URL = rawBase
  ? rawBase.endsWith('/api/v1')
    ? rawBase
    : `${rawBase}/api/v1`
  : '/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,         // send refresh-token cookie
  timeout: 30000,
});

// ── Request interceptor: attach access token ──────────
api.interceptors.request.use((config) => {
  // Token is read from Redux store via a module-level getter or sessionStorage
  // to avoid circular imports and persist across page navigation
  const token = window.__kgmsAccessToken || sessionStorage.getItem('kgms_auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Response interceptor: handle 401 & refresh ───────
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(({ resolve, reject }) =>
    error ? reject(error) : resolve(token)
  );
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    if (error.response?.status === 401 && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          original.headers.Authorization = `Bearer ${token}`;
          return api(original);
        });
      }

      original._retry = true;
      isRefreshing = true;

      try {
        const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, {}, { withCredentials: true });
        const newToken = data.data?.accessToken;
        window.__kgmsAccessToken = newToken;

        // Update Redux store token
        if (window.__kgmsSetToken) window.__kgmsSetToken(newToken);

        processQueue(null, newToken);
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        window.__kgmsAccessToken = null;
        // Redirect to login
        window.location.href = '/login';
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    // Surface user-friendly errors (skip 401 – handled above)
    if (error.response?.status !== 401) {
      const msg = error.response?.data?.message || 'An unexpected error occurred';
      if (error.response?.status >= 500) {
        toast.error(`Server error: ${msg}`);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
