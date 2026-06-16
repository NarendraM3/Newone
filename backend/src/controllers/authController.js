import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import * as User from '../models/User.js';
import { rowToUser } from '../models/User.js';
import * as Otp from '../models/Otp.js';
import * as smsService from '../services/smsService.js';

const FIREBASE_API_KEY = process.env.FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY || 'AIzaSyBxQSl5liIwMd452_a38gqDn7CuuGyp2fE';

function generateToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  });
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

async function issueTokens(userId) {
  const token = generateToken(userId);
  const refreshToken = crypto.randomBytes(48).toString('hex');
  const refreshDays = Number(process.env.JWT_REFRESH_EXPIRES_DAYS || 30);
  const refreshExpiresAt = new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000);
  await User.createRefreshToken(userId, hashToken(refreshToken), refreshExpiresAt);
  return { token, refreshToken };
}

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function generateOtpExpiry() {
  return new Date(Date.now() + 5 * 60 * 1000);
}

function validatePassword(password) {
  const errors = [];
  if (!password || password.length < 8) errors.push('Minimum 8 characters');
  if (!/[A-Z]/.test(password)) errors.push('At least one uppercase letter');
  if (!/[a-z]/.test(password)) errors.push('At least one lowercase letter');
  if (!/\d/.test(password)) errors.push('At least one number');
  return errors;
}

function normalizePhone(value) {
  return String(value || '').replace(/\D/g, '').slice(-10);
}

function normalizeFirebasePhone(value) {
  return String(value || '').replace(/\D/g, '').slice(-10);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function sanitizeText(value) {
  return String(value || '').replace(/[<>]/g, '').trim();
}

async function verifyFirebaseIdToken(idToken) {
  if (!idToken) {
    throw Object.assign(new Error('Firebase ID token is required'), { statusCode: 400 });
  }

  console.log('[AUTH] Verifying Firebase ID token');
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.users?.[0]) {
    console.error('[AUTH] Firebase token verification failed:', data.error?.message || response.statusText);
    throw Object.assign(new Error('Firebase authentication failed. Please try again.'), { statusCode: 401 });
  }

  const firebaseUser = data.users[0];
  console.log('[AUTH] Firebase token verified:', {
    localId: firebaseUser.localId,
    email: firebaseUser.email || null,
    phoneNumber: firebaseUser.phoneNumber || null,
  });
  return firebaseUser;
}

export async function sendMobileOtp(req, res, next) {
  try {
    const { phone, mobileNumber, mobile_number } = req.body;
    const normalizedPhone = normalizePhone(phone || mobileNumber || mobile_number);

    if (!normalizedPhone || !/^\d{10}$/.test(normalizedPhone)) {
      return res.status(400).json({ message: 'Valid 10-digit mobile number is required' });
    }

    const otp = generateOtp();
    const expiresAt = generateOtpExpiry();
    await Otp.createMobileOtp(normalizedPhone, otp, expiresAt);
    await smsService.sendSmsOtp(normalizedPhone, otp);

    const isDev = !process.env.SMS_API_URL;
    res.json({
      message: 'OTP sent to your mobile number',
      phone: normalizedPhone,
      ...(isDev ? { devOtp: otp } : {}),
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyMobileOtp(req, res, next) {
  try {
    const { phone, mobileNumber, mobile_number, otp } = req.body;
    const normalizedPhone = normalizePhone(phone || mobileNumber || mobile_number);

    if (!normalizedPhone || !otp) {
      return res.status(400).json({ message: 'Phone number and OTP are required' });
    }

    const pending = await Otp.findLatestPending(normalizedPhone);
    if (!pending) {
      return res.status(400).json({ message: 'No OTP request found. Please request a new OTP.' });
    }

    if (pending.otp !== otp) {
      await Otp.incrementAttempts(pending.id);
      return res.status(400).json({ message: 'Invalid OTP. Please try again.' });
    }

    await Otp.markVerified(pending.id);
    res.json({ message: 'Mobile number verified successfully', verified: true });
  } catch (error) {
    next(error);
  }
}

export async function register(req, res, next) {
  try {
    const { name, fullName, email, password, phone, mobileNumber, mobile_number } = req.body;
    const displayName = sanitizeText(name || fullName);
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const normalizedPhone = normalizePhone(phone || mobileNumber || mobile_number);

    if (!displayName || !normalizedEmail || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({ message: 'Valid email is required' });
    }

    if (!/^\d{10}$/.test(normalizedPhone)) {
      return res.status(400).json({ message: 'Valid 10-digit mobile number is required' });
    }

    const passwordErrors = validatePassword(password);
    if (passwordErrors.length > 0) {
      return res.status(400).json({ message: 'Password validation failed', errors: passwordErrors });
    }

    const exists = await User.findByEmail(normalizedEmail);
    if (exists) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const phoneExists = await User.findByPhone(normalizedPhone);
    if (phoneExists) {
      return res.status(409).json({ message: 'Phone number already registered' });
    }

    const phoneVerified = await Otp.hasVerifiedMobile(normalizedPhone);
    if (!phoneVerified) {
      return res.status(400).json({ message: 'Please verify your mobile number via OTP before registering' });
    }

    const user = await User.create({
      name: displayName,
      email: normalizedEmail,
      password,
      phone: normalizedPhone,
      role: 'customer',
    });
    const { token, refreshToken } = await issueTokens(user.id);

    res.status(201).json({ token, refreshToken, user });
  } catch (error) {
    next(error);
  }
}

export async function firebaseLogin(req, res, next) {
  try {
    const { idToken, name, email, avatar } = req.body;
    const firebaseUser = await verifyFirebaseIdToken(idToken);
    const normalizedEmail = String(firebaseUser.email || email || '').trim().toLowerCase();
    const firebasePhone = normalizeFirebasePhone(firebaseUser.phoneNumber);
    const displayName = sanitizeText(firebaseUser.displayName || name || normalizedEmail.split('@')[0] || 'Customer');
    const photoUrl = String(firebaseUser.photoUrl || avatar || '');

    if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
      return res.status(400).json({ message: 'Google account email is required' });
    }

    console.log('[AUTH] Firebase Google login profile:', { email: normalizedEmail, firebasePhone });

    let user = await User.findByEmail(normalizedEmail);
    if (user) {
      const update = {
        name: displayName || user.name,
        avatar: photoUrl || user.avatar,
      };
      if (firebasePhone && !user.phone) {
        const phoneOwner = await User.findByPhone(firebasePhone);
        if (!phoneOwner || phoneOwner.id === user.id) {
          update.phone = firebasePhone;
        }
      }
      user = await User.updateById(user.id, update);
      console.log('[AUTH] Updated Firebase user profile:', user.id);
    } else {
      if (firebasePhone) {
        const phoneOwner = await User.findByPhone(firebasePhone);
        if (phoneOwner) {
          return res.status(409).json({ message: 'Mobile number is already registered with another account' });
        }
      }
      user = await User.createFederated({
        name: displayName,
        email: normalizedEmail,
        phone: firebasePhone || undefined,
        avatar: photoUrl,
        role: 'customer',
      });
      console.log('[AUTH] Created Firebase user profile:', user.id);
    }

    const { token, refreshToken } = await issueTokens(user.id);
    res.json({ token, refreshToken, user });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, credential, phone, mobileNumber, password } = req.body;
    const loginId = email || credential || phone || mobileNumber;

    if (!loginId || !password) {
      return res.status(400).json({ message: 'Email or mobile number and password are required' });
    }

    const user = await User.findByEmailOrUsername(loginId);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email/mobile or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email/mobile or password' });
    }

    const { token, refreshToken } = await issueTokens(user.id);
    const { password: _, ...userWithoutPassword } = user;
    const authenticatedUser = rowToUser(userWithoutPassword);

    res.json({
      token,
      refreshToken,
      user: {
        id: authenticatedUser.id,
        _id: authenticatedUser.id,
        name: authenticatedUser.name,
        email: authenticatedUser.email,
        role: authenticatedUser.role,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body || {};
    if (refreshToken) {
      await User.revokeRefreshToken(hashToken(refreshToken));
    }
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
}

export async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ message: 'Refresh token is required' });
    }

    const stored = await User.findRefreshToken(hashToken(refreshToken));
    if (!stored) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    await User.revokeRefreshToken(hashToken(refreshToken));
    const tokens = await issueTokens(stored.user_id);
    const user = await User.findById(stored.user_id);
    res.json({ ...tokens, user });
  } catch (error) {
    next(error);
  }
}

export async function getProfile(req, res, next) {
  try {
    const wishlist = await User.getWishlist(req.user.id);
    res.json({ ...req.user, wishlist });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { name, fullName, avatar, email, currentPassword, newPassword } = req.body;
    const phone = normalizePhone(req.body.phone || req.body.mobileNumber || req.body.mobile_number);
    const update = {
      name: name || fullName ? sanitizeText(name || fullName) : undefined,
      avatar: avatar ? String(avatar) : undefined,
      email: email ? String(email).trim().toLowerCase() : undefined,
    };

    if (update.email) {
      if (!isValidEmail(update.email)) {
        return res.status(400).json({ message: 'Valid email is required' });
      }
      const existing = await User.findByEmail(update.email);
      if (existing && existing.id !== req.user.id) {
        return res.status(409).json({ message: 'Email already registered' });
      }
    }

    if (phone && phone !== req.user.phone) {
      const existingPhone = await User.findByPhone(phone);
      if (existingPhone && existingPhone.id !== req.user.id) {
        return res.status(409).json({ message: 'Phone number already registered' });
      }
      const verified = await Otp.hasVerifiedMobile(phone);
      if (!verified) {
        return res.status(400).json({ message: 'Please verify the new mobile number before updating profile' });
      }
      update.phone = phone;
    }

    if (newPassword) {
      const passwordErrors = validatePassword(newPassword);
      if (passwordErrors.length > 0) {
        return res.status(400).json({ message: 'Password validation failed', errors: passwordErrors });
      }
      const userWithPassword = await User.findByIdWithPassword(req.user.id);
      const validCurrent = await bcrypt.compare(String(currentPassword || ''), userWithPassword.password);
      if (!validCurrent) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
      await User.updatePassword(req.user.id, newPassword);
      await User.revokeUserRefreshTokens(req.user.id);
    }

    const user = await User.updateById(req.user.id, update);
    res.json(user);
  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(404).json({ message: 'No account found with this email' });
    }

    const otp = generateOtp();
    const expiry = new Date(Date.now() + 15 * 60 * 1000);

    await User.setResetOtp(email, otp, expiry);

    console.log(`\n========== PASSWORD RESET OTP ==========`);
    console.log(`Email: ${email}`);
    console.log(`OTP: ${otp}`);
    console.log(`Expires: ${expiry}`);
    console.log(`========================================\n`);

    res.json({ message: 'OTP sent to your email', otp });
  } catch (error) {
    next(error);
  }
}

export async function verifyOtp(req, res, next) {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: 'Email and OTP are required' });
    }

    const user = await User.findByResetOtp(email, otp);
    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    res.json({ message: 'OTP verified successfully', verified: true });
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { email, otp, password } = req.body;

    if (!email || !otp || !password) {
      return res.status(400).json({ message: 'Email, OTP and new password are required' });
    }

    const passwordErrors = validatePassword(password);
    if (passwordErrors.length > 0) {
      return res.status(400).json({ message: 'Password validation failed', errors: passwordErrors });
    }

    const user = await User.findByResetOtp(email, otp);
    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    await User.updatePassword(user.id, password);
    await User.clearResetOtp(user.id);

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    next(error);
  }
}
