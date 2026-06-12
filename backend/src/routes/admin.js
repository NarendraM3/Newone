import { Router } from 'express';
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminOrders,
  getAdminProducts,
  getAdminProfile,
  getCustomers,
  getDashboardStats,
  getInventory,
  getNotifications,
  getRevenueAnalytics,
  updateAdminOrderStatus,
  updateAdminProduct,
} from '../controllers/adminController.js';
import { protectAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/me', protectAdmin, getAdminProfile);
router.get('/stats', protectAdmin, getDashboardStats);
router.get('/products', protectAdmin, getAdminProducts);
router.post('/products', protectAdmin, createAdminProduct);
router.put('/products/:id', protectAdmin, updateAdminProduct);
router.delete('/products/:id', protectAdmin, deleteAdminProduct);
router.get('/orders', protectAdmin, getAdminOrders);
router.put('/orders/:id/status', protectAdmin, updateAdminOrderStatus);
router.get('/customers', protectAdmin, getCustomers);
router.get('/analytics/revenue', protectAdmin, getRevenueAnalytics);
router.get('/inventory', protectAdmin, getInventory);
router.get('/notifications', protectAdmin, getNotifications);

export default router;
