import * as Cart from '../models/Cart.js';
import { findById as findProduct } from '../models/Product.js';

export async function getCart(req, res, next) {
  try {
    console.log('[Cart Backend] getCart for user:', req.user.id);
    const cart = await Cart.findByUser(req.user.id);
    console.log('[Cart Backend] getCart items count:', cart.items?.length);
    res.json(cart);
  } catch (error) {
    console.error('[Cart Backend] getCart error:', error.message);
    next(error);
  }
}

export async function addToCart(req, res, next) {
  try {
    const { productId, quantity = 1 } = req.body;
    console.log('[Cart Backend] addToCart called:', { productId, quantity, userId: req.user.id });

    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required' });
    }

    const product = await findProduct(productId);
    if (!product || !product.isActive) {
      console.log('[Cart Backend] Product not found or inactive:', productId);
      return res.status(404).json({ message: 'Product not found' });
    }

    const cart = await Cart.upsertItem(req.user.id, productId, quantity);
    console.log('[Cart Backend] Cart updated, total items:', cart.items.length);
    res.json(cart);
  } catch (error) {
    console.error('[Cart Backend] addToCart error:', error.message);
    next(error);
  }
}

export async function mergeCart(req, res, next) {
  try {
    const { items } = req.body;
    console.log('[Cart Backend] mergeCart called:', { userId: req.user.id, itemsCount: items?.length });

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.json({ message: 'No items to merge', merged: 0 });
    }

    const cart = await Cart.mergeItems(req.user.id, items);
    res.json({ message: 'Cart merged', cart });
  } catch (error) {
    console.error('[Cart Backend] mergeCart error:', error.message);
    next(error);
  }
}

export async function updateCartItem(req, res, next) {
  try {
    const { quantity } = req.body;
    const { itemId } = req.params;
    console.log('[Cart Backend] updateCartItem:', { itemId, quantity, userId: req.user.id });

    if (quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be at least 1' });
    }

    const cart = await Cart.setItemQuantity(req.user.id, itemId, quantity);
    res.json(cart);
  } catch (error) {
    console.error('[Cart Backend] updateCartItem error:', error.message);
    next(error);
  }
}

export async function removeFromCart(req, res, next) {
  try {
    const { itemId } = req.params;
    console.log('[Cart Backend] removeFromCart:', { itemId, userId: req.user.id });

    const cart = await Cart.removeItem(req.user.id, itemId);
    console.log('[Cart Backend] Item removed, remaining items:', cart.items.length);
    res.json(cart);
  } catch (error) {
    console.error('[Cart Backend] removeFromCart error:', error.message);
    next(error);
  }
}

export async function clearCart(req, res, next) {
  try {
    console.log('[Cart Backend] clearCart for user:', req.user.id);
    await Cart.clearByUser(req.user.id);
    res.json({ message: 'Cart cleared' });
  } catch (error) {
    console.error('[Cart Backend] clearCart error:', error.message);
    next(error);
  }
}
