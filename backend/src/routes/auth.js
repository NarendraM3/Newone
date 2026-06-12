import { Router } from 'express';
import {
  register, login, getProfile, updateProfile,
  forgotPassword, verifyOtp, resetPassword,
  sendOtp, sendEmailVerificationOtp, verifyEmailOtp, verifyPhoneOtp, logout, refresh,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.post('/refresh', refresh);
router.get('/me', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/send-otp', sendOtp);
router.post('/send-email-otp', sendEmailVerificationOtp);
router.post('/verify-email-otp', verifyEmailOtp);
router.post('/verify-phone-otp', verifyPhoneOtp);
router.post('/forgot-password', forgotPassword);
router.post('/verify-otp', verifyOtp);
router.post('/reset-password', resetPassword);

export default router;
