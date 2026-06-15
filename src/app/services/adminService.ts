import api from './api';

export const adminService = {
  me: () => api.get('/admin/me'),
  getStats: () => api.get('/admin/stats'),
  getProducts: (params?: { page?: number; limit?: number; search?: string; status?: string }) =>
    api.get('/admin/products', { params }),

  createProduct: async (data: any, files?: File[]) => {
    if (files && files.length > 0) {
      const formData = new FormData();
      for (const [key, value] of Object.entries(data)) {
        if (key === 'imageData' || key === 'imageFileName' || key === 'imageMimeType') continue;
        if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      }
      files.forEach(file => formData.append('images', file));
      return api.post('/admin/products', formData);
    }
    return api.post('/admin/products', data);
  },

  updateProduct: async (id: string, data: any, files?: File[]) => {
    if (files && files.length > 0) {
      const formData = new FormData();
      for (const [key, value] of Object.entries(data)) {
        if (key === 'imageData' || key === 'imageFileName' || key === 'imageMimeType') continue;
        if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      }
      files.forEach(file => formData.append('images', file));
      return api.put(`/admin/products/${id}`, formData);
    }
    return api.put(`/admin/products/${id}`, data);
  },

  deleteProduct: (id: string) => api.delete(`/admin/products/${id}`),
  bulkDeleteProducts: (ids: string[]) => api.post('/admin/products/bulk-delete', { ids }),
  bulkCreateProducts: (products: any[]) => api.post('/admin/products/bulk', { products }),
  excelUploadProducts: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/admin/products/excel-upload', formData);
  },
  excelPreview: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/admin/products/excel-upload?preview=true', formData);
  },
  toggleProductPopular: (id: string) => api.put(`/admin/products/${id}/popular`),
  reorderPopularProducts: (items: { id: string; order: number }[]) => api.put('/admin/products/popular/reorder', { items }),
  getPopularSettings: () => api.get('/admin/popular/settings'),
  updatePopularSettings: (enabled: boolean) => api.put('/admin/popular/settings', { enabled }),
  getCategories: () => api.get('/categories'),
  getOrders: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get('/admin/orders', { params }),
  updateOrderStatus: (id: string, status: string, description?: string) =>
    api.put(`/admin/orders/${id}/status`, { status, description }),
  getCustomers: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get('/admin/customers', { params }),
  getRevenueAnalytics: () => api.get('/admin/analytics/revenue'),
  getInventory: () => api.get('/admin/inventory'),
  getNotifications: () => api.get('/admin/notifications'),
};
