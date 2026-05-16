import * as authApi from '../api/auth';
import { STORAGE_KEYS } from '../constants/storage';

const persistSession = (data) => {
  if (!data?.token) return;
  localStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
  if (data.refreshToken) {
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refreshToken);
  }
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user ?? data));
};

const authService = {
  login: async (credentials) => {
    const { data } = await authApi.login(credentials);
    persistSession(data);
    return data;
  },

  googleLogin: async (credential) => {
    const { data } = await authApi.googleLogin(credential);
    persistSession(data);
    return data;
  },

  register: async (userData) => {
    const { data } = await authApi.register(userData);
    return data;
  },

  verifyOtp: async (payload) => (await authApi.verifyOtp(payload)).data,

  forgotPassword: async (email) =>
    (await authApi.forgotPassword(email)).data,

  verifyPasswordOtp: async (payload) =>
    (await authApi.verifyPasswordOtp(payload)).data,

  resetPassword: async (payload) =>
    (await authApi.resetPassword(payload)).data,

  logout: () => {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
  },
};

export default authService;
