import api from './api';

export const authService = {
  register: (data: { name: string; email: string; password: string; phone?: string; firebaseIdToken?: string }) =>
    api.post('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),

  firebaseLogin: (data: { idToken: string; name?: string | null; email?: string | null; avatar?: string | null }) =>
    api.post('/auth/firebase-login', data),

  getProfile: () =>
    api.get('/profile'),

  updateProfile: (data: {
    name?: string;
    email?: string;
    phone?: string;
    avatar?: string;
    currentPassword?: string;
    newPassword?: string;
  }) =>
    api.put('/profile', data),

  logout: () =>
    api.post('/auth/logout', { refreshToken: localStorage.getItem('refreshToken') }),

  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }),

  forgotPassword: (data: { email: string }) =>
    api.post('/auth/forgot-password', data),

  verifyOtp: (data: { email: string; otp: string }) =>
    api.post('/auth/verify-otp', data),

  resetPassword: (data: { email: string; otp: string; password: string }) =>
    api.post('/auth/reset-password', data),
};
