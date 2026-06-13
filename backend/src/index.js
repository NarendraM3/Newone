import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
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
const PORT = process.env.PORT || 5000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '..', 'uploads');

/* ===========================
   CORS CONFIGURATION
=========================== */
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175'
  ],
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

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`Health Check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
