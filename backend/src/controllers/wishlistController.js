import * as User from '../models/User.js';
import { findById as findProduct } from '../models/Product.js';

export async function getWishlist(req, res, next) {
  try {
    const wishlistIds = await User.getWishlist(req.user.id);
    const products = [];
    for (const id of wishlistIds) {
      const product = await findProduct(id);
      if (product?.isActive) products.push(product);
    }
    res.json(products);
  } catch (error) {
    next(error);
  }
}

export async function addToWishlist(req, res, next) {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ message: 'productId is required' });
    }
    const wishlistIds = await User.addToWishlist(req.user.id, productId);
    const products = [];
    for (const id of wishlistIds) {
      const product = await findProduct(id);
      if (product?.isActive) products.push(product);
    }
    res.json(products);
  } catch (error) {
    next(error);
  }
}

export async function removeFromWishlist(req, res, next) {
  try {
    const { productId } = req.params;
    const wishlistIds = await User.removeFromWishlist(req.user.id, productId);
    const products = [];
    for (const id of wishlistIds) {
      const product = await findProduct(id);
      if (product?.isActive) products.push(product);
    }
    res.json(products);
  } catch (error) {
    next(error);
  }
}
