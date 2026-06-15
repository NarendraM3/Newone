import jwt from 'jsonwebtoken';
import { findById } from '../models/User.js';

export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    const timestamp = new Date().toISOString();

    console.log(`[AUTH ${timestamp}] Request: ${req.method} ${req.originalUrl}`);
    console.log(`[AUTH ${timestamp}] Authorization header:`, authHeader ? `${authHeader.substring(0, 20)}...` : 'MISSING');

    if (!authHeader?.startsWith('Bearer ')) {
      console.error(`[AUTH ${timestamp}] FAILED - No Bearer token in Authorization header`);
      return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
    }

    const token = authHeader.split(' ')[1];
    console.log(`[AUTH ${timestamp}] Token extracted: ${token.substring(0, 20)}...`);

    if (!process.env.JWT_SECRET) {
      console.error(`[AUTH ${timestamp}] FAILED - JWT_SECRET is not set in environment`);
      return res.status(500).json({ success: false, message: 'Server configuration error: JWT secret missing' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtError) {
      console.error(`[AUTH ${timestamp}] FAILED - JWT verification error:`, jwtError.message);
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({ success: false, message: 'Token expired, please login again' });
      }
      if (jwtError.name === 'JsonWebTokenError') {
        return res.status(401).json({ success: false, message: 'Invalid token, please login again' });
      }
      return res.status(401).json({ success: false, message: `Token verification failed: ${jwtError.message}` });
    }

    console.log(`[AUTH ${timestamp}] JWT verified - userId: ${decoded.id}`);

    const user = await findById(decoded.id);
    if (!user) {
      console.error(`[AUTH ${timestamp}] FAILED - User not found for id: ${decoded.id}`);
      return res.status(401).json({ success: false, message: 'User account not found' });
    }

    console.log(`[AUTH ${timestamp}] SUCCESS - User authenticated: ${user.id} (${user.email || user.phone || 'no contact'})`);
    req.user = user;
    next();
  } catch (error) {
    console.error(`[AUTH ${new Date().toISOString()}] UNEXPECTED ERROR in auth middleware:`, error.message);
    if (error.stack) console.error('[AUTH] Stack:', error.stack);
    return res.status(401).json({ success: false, message: `Authentication failed: ${error.message}` });
  }
}

// Optional auth - tries to authenticate but does NOT reject if token is missing/invalid.
// Use for routes that support both authenticated and guest users.
export async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      console.log(`[OPTIONAL_AUTH] No Bearer token - continuing as guest`);
      return next();
    }

    const token = authHeader.split(' ')[1];
    if (!process.env.JWT_SECRET) {
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await findById(decoded.id);
    if (user) {
      req.user = user;
      console.log(`[OPTIONAL_AUTH] User authenticated: ${user.id}`);
    }
  } catch {
    // Silently ignore - continue as guest
    console.log(`[OPTIONAL_AUTH] Token invalid - continuing as guest`);
  }
  next();
}

export function adminOnly(req, res, next) {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ message: 'Admin access required' });
}

export async function protectAdmin(req, res, next) {
  return protect(req, res, () => adminOnly(req, res, next));
}
