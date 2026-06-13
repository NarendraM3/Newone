import api from './api';

export const bannerService = {
  getBanners: (params?: { admin?: boolean }) =>
    api.get('/banners', { params }),
  createBanner: (data: any) => api.post('/banners', data),
  updateBanner: (id: string, data: any) => api.put(`/banners/${id}`, data),
  deleteBanner: (id: string) => api.delete(`/banners/${id}`),
};
