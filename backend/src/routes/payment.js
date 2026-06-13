import { Router } from 'express';
import { createRazorpayOrder, recordPaymentStatus, verifyAndCreateOrder, getPaymentConfig, validatePromoCode } from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/config', getPaymentConfig);
router.post('/validate-promo', protect, validatePromoCode);
router.post('/create-order', protect, createRazorpayOrder);
router.post('/verify', protect, verifyAndCreateOrder);
router.post('/status', protect, recordPaymentStatus);

export default router;
