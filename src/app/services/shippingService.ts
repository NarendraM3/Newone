import api from './api';

export interface DeliveryQuote {
  cost: number;
  method: string;
  estimatedDays: string;
  pincode: string;
  serviceable: boolean;
  availabilityMessage: string;
}

export const shippingService = {
  checkPincode: (pincode: string) =>
    api.get<{ pincode: string; serviceable: boolean; estimatedDays: number | null; message: string }>(`/shipping/pincode/${pincode}`),

  calculateShipping: (pincode: string, subtotal = 0) =>
    api.post<{ cost: number; method: string; estimatedDays: string }>('/shipping/calculate', { pincode, subtotal }),
};
