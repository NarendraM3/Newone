import { Router } from 'express';
import { createRazorpayOrder, recordPaymentStatus, verifyAndCreateOrder, getPaymentConfig, validatePromoCode } from '../controllers/paymentController.js';
import { protect, optionalAuth } from '../middleware/auth.js';

const router = Router();

// Auth logging middleware for debugging
function logAuthContext(req, res, next) {
  const timestamp = new Date().toISOString();
  const authHeader = req.headers.authorization;
  console.log(`[PAYMENT_ROUTE ${timestamp}] ${req.method} ${req.originalUrl}`);
  console.log(`[PAYMENT_ROUTE ${timestamp}] Authorization present: ${!!authHeader}`);
  console.log(`[PAYMENT_ROUTE ${timestamp}] Body userId: ${req.body?.userId || 'not provided'}`);
  if (authHeader) {
    console.log(`[PAYMENT_ROUTE ${timestamp}] Auth header prefix: ${authHeader.substring(0, 15)}...`);
  }
  next();
}

router.get('/config', getPaymentConfig);
router.post('/validate-promo', logAuthContext, optionalAuth, validatePromoCode);
router.post('/create-order', logAuthContext, optionalAuth, createRazorpayOrder);
router.post('/verify', logAuthContext, protect, verifyAndCreateOrder);
router.post('/status', logAuthContext, protect, recordPaymentStatus);

export default router;
