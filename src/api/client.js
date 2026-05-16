import axios from 'axios';
import { STORAGE_KEYS } from '../constants/storage';

const BASE_URL =
  import.meta.env.VITE_API_URL || 'https://alkhairplatform.runasp.net';

const apiClient = axios.create({ baseURL: BASE_URL });

// AuthContext registers a React-aware logout handler at mount. Until then,
// a safe fallback clears storage and bounces to /login.
let onUnauthorized = () => {
  localStorage.removeItem(STORAGE_KEYS.TOKEN);
  localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);
  if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
};

export const setUnauthorizedHandler = (handler) => {
  if (typeof handler === 'function') onUnauthorized = handler;
};

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

const refreshAuthToken = async () => {
  const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  if (!refreshToken || !token) throw new Error('Missing refresh token');

  const { data } = await axios.post(`${BASE_URL}/api/Auth/refresh-token`, {
    token,
    refreshToken,
  });

  const newToken = data.token ?? data.Token;
  const newRefreshToken = data.refreshToken ?? data.RefreshToken;
  if (!newToken) throw new Error('Refresh response missing token');

  localStorage.setItem(STORAGE_KEYS.TOKEN, newToken);
  if (newRefreshToken) {
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken);
  }
  return newToken;
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    // Don't try to refresh on auth endpoints themselves — a 401 from /login
    // means "wrong credentials", not "token expired". Refreshing in that case
    // would mask the real error with a confusing "Missing refresh token".
    const isAuthCall = originalRequest?.url?.includes('/api/Auth/');

    if (status === 401 && originalRequest && !originalRequest._retry && !isAuthCall) {
      originalRequest._retry = true;
      try {
        const newToken = await refreshAuthToken();
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        onUnauthorized();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export const extractErrorMessage = (
  error,
  fallback = '',
) => {
  const data = error?.response?.data;
  if (!data) return error?.message || fallback;
  if (typeof data === 'string') return data;
  if (data.message) return data.message;
  if (data.error) return data.error;
  if (data.errors) {
    const first = Object.values(data.errors)[0];
    return Array.isArray(first) ? first[0] : String(first);
  }
  return fallback;
};

export default apiClient;
