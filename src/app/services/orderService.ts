import api from './api';

export const orderService = {
  createOrder: (data: {
    shippingAddress: any;
    paymentMethod: 'cod' | 'upi' | 'credit-card' | 'debit-card' | 'net-banking';
    notes?: string;
    deliveryInstructions?: string;
    promoCode?: string;
    discountAmount?: number;
    items?: any[];
  }) => api.post('/orders', data),

  createRazorpayOrder: (data: { amount: number; userId?: string; cartTotal?: number; promoCode?: string; discountAmount?: number; items?: any[] }) =>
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
    paymentMethod?: string;
    notes?: string;
    deliveryInstructions?: string;
    promoCode?: string;
    discountAmount?: number;
    userId?: string;
    items?: any[];
  }) => api.post('/payment/verify', data),

  recordPaymentStatus: (data: {
    razorpayOrderId: string;
    razorpayPaymentId?: string;
    status: 'failed' | 'cancelled';
    amount?: number;
    reason?: string;
  }) => api.post('/payment/status', data),

  getPaymentConfig: () => api.get('/payment/config'),

  validatePromoCode: (code: string, subtotal: number, userId?: string) =>
    api.post('/payment/validate-promo', { code, subtotal, userId }),

  getUserOrders: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get('/orders', { params }),

  getOrderById: (id: string) =>
    api.get(`/orders/${id}`),

  getAllOrders: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get('/orders/all', { params }),

  updateOrderStatus: (id: string, status: string, description?: string) =>
    api.put(`/orders/${id}/status`, { status, description }),
};
