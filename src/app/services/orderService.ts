import api from './api';

export const orderService = {
  createOrder: (data: {
    shippingAddress: any;
    paymentMethod: 'razorpay' | 'cod';
    notes?: string;
  }) => api.post('/orders', data),

  createRazorpayOrder: (data: { amount: number; userId?: string; cartTotal?: number }) =>
    api.post('/payment/create-order', data),

  verifyPayment: (data: {
    orderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) => api.post('/orders/verify-payment', data),

  verifyAndCreateOrder: (data: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    shippingAddress: any;
    notes?: string;
  }) => api.post('/payment/verify', data),

  getUserOrders: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get('/orders', { params }),

  getOrderById: (id: string) =>
    api.get(`/orders/${id}`),

  getAllOrders: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get('/orders/all', { params }),

  updateOrderStatus: (id: string, status: string, description?: string) =>
    api.put(`/orders/${id}/status`, { status, description }),
};
