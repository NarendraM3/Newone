import api from './api';

export const adminService = {
  me: () => api.get('/admin/me'),
  getStats: () => api.get('/admin/stats'),
  getProducts: (params?: { page?: number; limit?: number; search?: string; status?: string }) =>
    api.get('/admin/products', { params }),
  createProduct: (data: any) => api.post('/admin/products', data),
  updateProduct: (id: string, data: any) => api.put(`/admin/products/${id}`, data),
  deleteProduct: (id: string) => api.delete(`/admin/products/${id}`),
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
