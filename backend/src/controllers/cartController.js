import * as Cart from '../models/Cart.js';
import { findById as findProduct } from '../models/Product.js';

export async function getCart(req, res, next) {
  try {
    const cart = await Cart.findByUser(req.user.id);
    res.json(cart);
  } catch (error) {
    next(error);
  }
}

export async function addToCart(req, res, next) {
  try {
    const { productId, quantity = 1, selectedWeight } = req.body;

    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required' });
    }

    const product = await findProduct(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const cart = await Cart.upsertItem(req.user.id, productId, quantity, selectedWeight);
    res.json(cart);
  } catch (error) {
    next(error);
  }
}

export async function mergeCart(req, res, next) {
  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.json({ message: 'No items to merge', merged: 0 });
    }

    const result = await Cart.mergeItems(req.user.id, items);
    res.json({ message: 'Cart merged', merged: result.merged, cart: result.cart });
  } catch {
    res.json({ message: 'Cart merge completed with warnings', merged: 0 });
  }
}

export async function updateCartItem(req, res, next) {
  try {
    const { quantity } = req.body;
    const itemId = req.params.itemId || req.body.itemId || req.body.id || req.body.productId;

    if (quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1' });
    }

    const cart = await Cart.setItemQuantity(req.user.id, itemId, quantity);
    res.json(cart);
  } catch (error) {
    next(error);
  }
}

export async function removeFromCart(req, res, next) {
  try {
    const itemId = req.params.itemId || req.body.itemId || req.body.id || req.body.productId;

    const cart = await Cart.removeItem(req.user.id, itemId);
    res.json(cart);
  } catch (error) {
    next(error);
  }
}

export async function clearCart(req, res, next) {
  try {
    await Cart.clearByUser(req.user.id);
    res.json({ message: 'Cart cleared' });
  } catch (error) {
    next(error);
  }
}
