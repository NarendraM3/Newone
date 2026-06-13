import api from './api';

export interface Address {
  _id: string;
  id?: string;
  fullName: string;
  phone: string;
  mobileNumber?: string;
  houseNo?: string;
  apartment?: string;
  street?: string;
  area?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  isDefault: boolean;
  label: 'home' | 'work' | 'other';
  latitude?: number;
  longitude?: number;
  location?: {
    type: string;
    coordinates: [number, number];
  };
}

export const addressService = {
  getAddresses: () => api.get('/addresses'),
  createAddress: (data: {
    fullName: string;
    phone: string;
    houseNo?: string;
    apartment?: string;
    street?: string;
    area?: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
    landmark?: string;
    isDefault?: boolean;
    label?: 'home' | 'work' | 'other';
    latitude?: number;
    longitude?: number;
  }) => api.post('/addresses', data),

  updateAddress: (id: string, data: any) =>
    api.put(`/addresses/${id}`, data),

  deleteAddress: (id: string) =>
    api.delete(`/addresses/${id}`),

  setDefaultAddress: (id: string) =>
    api.put(`/addresses/${id}/default`),
};
