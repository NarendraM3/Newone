import { Router } from 'express';
import {
  bulkCreateProducts,
  bulkDeleteProducts,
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
  toggleProductPopular,
  reorderPopularProducts,
  updatePopularSettings,
  getPopularSettings,
  updateAdminOrderStatus,
  updateAdminProduct,
  excelUploadProducts,
} from '../controllers/adminController.js';
import {
  getPincodes,
  getPincode,
  createPincode,
  bulkCreatePincodes,
  updatePincode,
  deletePincode,
  togglePincodeStatus,
} from '../controllers/pincodeController.js';
import { protectAdmin } from '../middleware/auth.js';
import { uploadProductImages } from '../middleware/upload.js';
import multer from 'multer';

const excelUpload = multer({ dest: 'uploads/excel/', limits: { fileSize: 5 * 1024 * 1024 } }).single('file');

const router = Router();

router.get('/me', protectAdmin, getAdminProfile);
router.get('/stats', protectAdmin, getDashboardStats);
router.get('/products', protectAdmin, getAdminProducts);
router.post('/products', protectAdmin, uploadProductImages, createAdminProduct);
router.post('/products/bulk', protectAdmin, bulkCreateProducts);
router.post('/products/bulk-delete', protectAdmin, bulkDeleteProducts);
router.post('/products/excel-upload', protectAdmin, excelUpload, excelUploadProducts);
router.put('/products/:id', protectAdmin, uploadProductImages, updateAdminProduct);
router.delete('/products/:id', protectAdmin, deleteAdminProduct);
router.get('/orders', protectAdmin, getAdminOrders);
router.put('/orders/:id/status', protectAdmin, updateAdminOrderStatus);
router.get('/customers', protectAdmin, getCustomers);
router.get('/analytics/revenue', protectAdmin, getRevenueAnalytics);
router.get('/inventory', protectAdmin, getInventory);
router.get('/notifications', protectAdmin, getNotifications);

router.get('/pincodes', protectAdmin, getPincodes);
router.get('/pincodes/:id', protectAdmin, getPincode);
router.post('/pincodes', protectAdmin, createPincode);
router.post('/pincodes/bulk', protectAdmin, bulkCreatePincodes);
router.put('/pincodes/:id', protectAdmin, updatePincode);
router.patch('/pincodes/:id/toggle', protectAdmin, togglePincodeStatus);
router.delete('/pincodes/:id', protectAdmin, deletePincode);

router.put('/products/:id/popular', protectAdmin, toggleProductPopular);
router.put('/products/popular/reorder', protectAdmin, reorderPopularProducts);
router.get('/popular/settings', protectAdmin, getPopularSettings);
router.put('/popular/settings', protectAdmin, updatePopularSettings);

export default router;
