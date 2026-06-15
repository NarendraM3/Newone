import axios from 'axios';

const IS_BROWSER = typeof window !== 'undefined';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = IS_BROWSER ? localStorage.getItem('token') : null;
  console.log(`[API] ${config.method?.toUpperCase()} ${config.url} - Token ${token ? 'present' : 'MISSING'}${token ? ` (${token.substring(0, 15)}...)` : ''}`);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest?._retry && !originalRequest?.url?.includes('/auth/refresh')) {
      const refreshToken = IS_BROWSER ? localStorage.getItem('refreshToken') : null;

      if (refreshToken) {
        originalRequest._retry = true;

        try {
          const res = await api.post('/auth/refresh', { refreshToken });
          localStorage.setItem('token', res.data.token);
          localStorage.setItem('refreshToken', res.data.refreshToken);
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${res.data.token}`;
          return api(originalRequest);
        } catch {
          localStorage.removeItem('refreshToken');
          if (IS_BROWSER) {
            window.dispatchEvent(new Event('auth:unauthorized'));
          }
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;
