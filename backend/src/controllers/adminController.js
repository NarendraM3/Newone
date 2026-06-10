import * as Order from '../models/Order.js';
import * as Product from '../models/Product.js';
import * as Category from '../models/Category.js';
import { countByRole } from '../models/User.js';
import pool from '../config/db.js';

export async function getDashboardStats(req, res, next) {
  try {
    const [totalOrdersResult, totalRevenueResult, totalUsers, totalProducts, totalCategories] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM orders"),
      pool.query("SELECT COALESCE(SUM(total), 0) as total FROM orders WHERE status != 'cancelled'"),
      countByRole('user'),
      Product.countDocuments({ isActive: true }),
      Category.countDocuments(),
    ]);

    const recentOrdersResult = await Order.find({}, 1, 5);
    const lowStockProducts = await Product.findLowStock(5, 10);

    const ordersByStatusResult = await pool.query(
      "SELECT status, COUNT(*)::int as count FROM orders GROUP BY status"
    );

    const ordersByStatus = {};
    for (const row of ordersByStatusResult.rows) {
      ordersByStatus[row.status] = row.count;
    }

    res.json({
      stats: {
        totalOrders: parseInt(totalOrdersResult.rows[0].count, 10),
        totalRevenue: parseFloat(totalRevenueResult.rows[0].total),
        totalUsers,
        totalProducts,
        totalCategories,
        lowStockCount: lowStockProducts.length,
      },
      recentOrders: recentOrdersResult.orders,
      ordersByStatus,
      lowStockProducts,
    });
  } catch (error) {
    next(error);
  }
}
