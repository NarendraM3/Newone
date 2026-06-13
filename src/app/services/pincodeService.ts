import api from './api';

export const pincodeService = {
  getPincodes: (params?: { search?: string; isActive?: string; page?: number; limit?: number }) =>
    api.get('/admin/pincodes', { params }),

  getPincode: (id: string) => api.get(`/admin/pincodes/${id}`),

  createPincode: (data: { pincode: string; city: string; state: string; isActive?: boolean }) =>
    api.post('/admin/pincodes', data),

  bulkCreatePincodes: (pincodes: { pincode: string; city: string; state: string; isActive?: boolean }[]) =>
    api.post('/admin/pincodes/bulk', { pincodes }),

  updatePincode: (id: string, data: { pincode?: string; city?: string; state?: string; isActive?: boolean }) =>
    api.put(`/admin/pincodes/${id}`, data),

  togglePincodeStatus: (id: string) =>
    api.patch(`/admin/pincodes/${id}/toggle`),

  deletePincode: (id: string) => api.delete(`/admin/pincodes/${id}`),

  checkPincode: (pincode: string) =>
    api.get<{ pincode: string; city: string | null; state: string | null; serviceable: boolean; message: string }>(`/pincodes/check/${pincode}`),
};
