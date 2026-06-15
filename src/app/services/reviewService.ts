import api from './api';

export const reviewService = {
  getProductReviews: (productId: string, page = 1, limit = 10) =>
    api.get(`/reviews/product/${productId}`, { params: { page, limit } }),
};
