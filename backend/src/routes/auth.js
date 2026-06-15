import { Router } from 'express';
import {
  register, login, getProfile, updateProfile,
  forgotPassword, verifyOtp, resetPassword,
  logout, refresh, firebaseLogin,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/firebase-login', firebaseLogin);
router.post('/logout', logout);
router.post('/refresh', refresh);
router.get('/me', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/forgot-password', forgotPassword);
router.post('/verify-otp', verifyOtp);
router.post('/reset-password', resetPassword);

export default router;
