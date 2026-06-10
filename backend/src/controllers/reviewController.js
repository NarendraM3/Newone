import * as Review from '../models/Review.js';
import { findById as findProduct } from '../models/Product.js';

export async function getProductReviews(req, res, next) {
  try {
    const { productId } = req.params;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const result = await Review.findByProduct(productId, page, limit);
    const ratingDistribution = await Review.getRatingDistribution(productId);
    const stats = await Review.getAverageRating(productId);

    res.json({
      reviews: result.reviews,
      pagination: { page, limit, total: result.total, pages: Math.ceil(result.total / limit) },
      ratingDistribution,
      averageRating: stats.averageRating,
      totalReviews: stats.totalReviews,
    });
  } catch (error) {
    next(error);
  }
}

export async function createReview(req, res, next) {
  try {
    const { productId } = req.params;
    const { rating, title, comment, images } = req.body;

    const product = await findProduct(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const existing = await Review.findOne({ product: productId, user: req.user.id });
    if (existing) {
      return res.status(400).json({ message: 'You have already reviewed this product' });
    }

    const review = await Review.create({
      product: productId,
      user: req.user.id,
      rating,
      title: title || '',
      comment,
      images: images || [],
    });

    await Review.updateProductRating(productId);

    res.status(201).json(review);
  } catch (error) {
    next(error);
  }
}

export async function checkUserReview(req, res, next) {
  try {
    const { productId } = req.params;
    const review = await Review.findOne({ product: productId, user: req.user.id });
    res.json({ hasReviewed: !!review, review });
  } catch (error) {
    next(error);
  }
}
