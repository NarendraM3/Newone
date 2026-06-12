import { Router } from 'express';
import { getCart, addToCart, mergeCart, updateCartItem, removeFromCart, clearCart } from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, getCart);
router.post('/add', protect, addToCart);
router.post('/merge', protect, mergeCart);
router.put('/update', protect, updateCartItem);
router.delete('/remove', protect, removeFromCart);
router.put('/:itemId', protect, updateCartItem);
router.delete('/:itemId', protect, removeFromCart);
router.delete('/', protect, clearCart);

export default router;
