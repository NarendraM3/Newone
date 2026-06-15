import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import { initDb } from './config/initDb.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import categoryRoutes from './routes/categories.js';
import cartRoutes from './routes/cart.js';
import orderRoutes from './routes/orders.js';
import addressRoutes from './routes/addresses.js';
import shippingRoutes from './routes/shipping.js';
import adminRoutes from './routes/admin.js';
import geocodingRoutes from './routes/geocoding.js';
import wishlistRoutes from './routes/wishlist.js';
import bannerRoutes from './routes/banners.js';
import reviewRoutes from './routes/reviews.js';
import paymentRoutes from './routes/payment.js';
import profileRoutes from './routes/profile.js';
import pincodeRoutes from './routes/pincode.js';
import { errorHandler } from './middleware/errorHandler.js';
import { rateLimit, sanitizeBody, securityHeaders } from './middleware/security.js';

const app = express();
const HOST = process.env.HOST || '0.0.0.0';
const PORT = process.env.PORT || 5000;
const uploadsDir = path.resolve(__dirname, '..', 'uploads');

/* ===========================
   CORS CONFIGURATION
=========================== */
const customOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map(s => s.trim()).filter(Boolean)
  : [];
const capacitorOrigins = [
  'https://localhost',
  'capacitor://localhost',
  'http://localhost',
];
const corsOrigins = [...new Set([...customOrigins, ...capacitorOrigins])];
app.use(cors({
  origin: corsOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With'
  ]
}));

app.options('*', cors());

/* ===========================
   MIDDLEWARE
=========================== */
app.use(express.json({ limit: '12mb' }));
app.use(express.urlencoded({ extended: true, limit: '12mb' }));
app.use('/uploads', express.static(uploadsDir));

app.use(securityHeaders);
app.use(sanitizeBody);

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    keyPrefix: 'api'
  })
);

/* ===========================
   HEALTH CHECK
=========================== */
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

app.post('/api/test-email', async (req, res) => {
  try {
    const { sendEmailOtp } = await import('./services/emailService.js');
    const testEmail = req.body.email || process.env.EMAIL_USER;
    const testOtp = '000000';
    const result = await sendEmailOtp(testEmail, testOtp);
    res.json({ success: true, provider: result.provider, message: `Test email sent to ${testEmail} via ${result.provider}` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/* ===========================
   SERVICE STATUS
=========================== */
(() => {
  const hasEmailHost = !!process.env.EMAIL_HOST;
  const hasEmailUser = !!process.env.EMAIL_USER;
  const hasEmailPass = !!process.env.EMAIL_PASSWORD;
  const isPlaceholder = process.env.EMAIL_PASSWORD === 'replace_with_your_gmail_app_password';
  const smtpReady = hasEmailHost && hasEmailUser && hasEmailPass && !isPlaceholder;

  console.log('--- Email Service Status ---');
  console.log(`  EMAIL_HOST:        ${process.env.EMAIL_HOST || '(not set)'}`);
  console.log(`  EMAIL_PORT:        ${process.env.EMAIL_PORT || '587'}`);
  console.log(`  EMAIL_USER:        ${process.env.EMAIL_USER || '(not set)'}`);
  console.log(`  EMAIL_PASSWORD:    ${hasEmailPass ? (isPlaceholder ? '(placeholder — not set)' : '(set)') : '(not set)'}`);
  console.log(`  EMAIL_FROM:        ${process.env.EMAIL_FROM || '(not set)'}`);
  console.log(`  SMTP ready:        ${smtpReady ? 'YES' : 'NO'}`);
  if (!smtpReady) {
    console.log('  ⚠ Email OTP will fall back to console logging (no real emails sent)');
  }
  console.log('---------------------------');
})();

/* ===========================
   RAZORPAY STATUS
=========================== */
(() => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  console.log('--- Razorpay Status ---');
  console.log(`  RAZORPAY_KEY_ID:     ${keyId ? `${keyId.substring(0, 12)}...` : '(not set)'}`);
  console.log(`  RAZORPAY_KEY_SECRET: ${keySecret ? '(set)' : '(not set)'}`);
  console.log(`  Razorpay ready:      ${keyId && keySecret ? 'YES' : 'NO'}`);
  console.log('-----------------------');
})();

/* ===========================
   ROUTES
=========================== */
app.use(
  '/api/auth',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 40,
    keyPrefix: 'auth'
  }),
  authRoutes
);

app.use('/api/profile', profileRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/shipping', shippingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/geocode', geocodingRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/pincodes', pincodeRoutes);

/* ===========================
   ERROR HANDLER
=========================== */
app.use(errorHandler);

/* ===========================
   PROCESS ERRORS
=========================== */
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

/* ===========================
   START SERVER
=========================== */
async function start() {
  console.log('Starting server...');

  try {
    await connectDB();
    await initDb({ closePool: false });

    app.listen(PORT, HOST, () => {
      console.log(`🚀 Server running on ${HOST}:${PORT}`);
      console.log(`Health Check: http://${HOST}:${PORT}/api/health`);
      console.log(`CORS origins: ${JSON.stringify(corsOrigins)}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
