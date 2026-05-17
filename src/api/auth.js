import apiClient from './client';

export const register = (userData) =>
  apiClient.post('/api/Auth/register', {
    FullName: userData.fullName,
    Email: userData.email,
    Password: userData.password,
    PhoneNumber: userData.phone ?? userData.phoneNumber,
    Role: userData.role,
  });

export const login = (credentials) =>
  apiClient.post('/api/Auth/login', {
    Email: credentials.email,
    Password: credentials.password,
  });

export const verifyOtp = ({ email, otpCode }) =>
  apiClient.post('/api/Auth/verify-otp', { Email: email, OtpCode: otpCode });

export const refreshToken = ({ token, refreshToken: refresh }) =>
  apiClient.post('/api/Auth/refresh-token', {
    Token: token,
    RefreshToken: refresh,
  });

export const forgotPassword = (email) =>
  apiClient.post('/api/Auth/forgot-password', { Email: email });

export const verifyPasswordOtp = ({ email, otpCode }) =>
  apiClient.post('/api/Auth/verify-password-otp', {
    Email: email,
    OtpCode: otpCode,
  });

export const resetPassword = ({ email, otpCode, newPassword }) =>
  apiClient.post('/api/Auth/reset-password', {
    Email: email,
    OtpCode: otpCode,
    NewPassword: newPassword,
  });

export const googleLogin = (credential) =>
  apiClient.post('/api/Auth/google-login', {
    idToken: credential,
    accessToken: credential,
  });
