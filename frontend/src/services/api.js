import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// ── Request Interceptor ──────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    // Attach auth token when Firebase is integrated (Phase 2)
    // const token = getFirebaseToken();
    // if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor ─────────────────────────────────────
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred';

    if (error.response?.status === 401) {
      // Handle unauthorized — redirect to login in Phase 2
      console.warn('[API] Unauthorized — redirect to login');
    }

    return Promise.reject(new Error(message));
  }
);

// ── Health ───────────────────────────────────────────────────
export const healthApi = {
  check: () => api.get('/health'),
  detailed: () => api.get('/health/detailed'),
};

export default api;
