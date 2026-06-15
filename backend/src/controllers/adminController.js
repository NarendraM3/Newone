import * as Order from '../models/Order.js';
import * as Product from '../models/Product.js';
import * as Category from '../models/Category.js';
import { countByRole, findCustomers as findCustomerSummaries } from '../models/User.js';
import pool from '../config/db.js';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import XLSX from 'xlsx';

const LOW_STOCK_THRESHOLD = Number(process.env.LOW_STOCK_THRESHOLD || 5);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PRODUCT_UPLOAD_DIR = path.resolve(__dirname, '..', '..', 'uploads', 'products');

function stockStatus(stock) {
  const value = Number(stock || 0);
  if (value <= 0) return 'out_of_stock';
  if (value <= LOW_STOCK_THRESHOLD) return 'low_stock';
  return 'in_stock';
}

export async function getAdminProfile(req, res) {
  res.json({ user: req.user });
}

export async function getDashboardStats(req, res, next) {
  try {
    const [
      totalOrdersResult,
      totalRevenueResult,
      totalCustomers,
      totalProducts,
      totalCategories,
      stockResult,
      todayRevenueResult,
      monthlyRevenueResult,
      ordersByStatusResult,
    ] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM orders'),
      pool.query("SELECT COALESCE(SUM(total), 0) as total FROM orders WHERE status != 'cancelled'"),
      countByRole('customer'),
      Product.countDocuments({}),
      Category.countDocuments(),
      pool.query(
        `SELECT
          COUNT(*) FILTER (WHERE stock > $1)::int AS in_stock,
          COUNT(*) FILTER (WHERE stock <= $1 AND stock > 0)::int AS low_stock,
          COUNT(*) FILTER (WHERE stock <= 0)::int AS out_of_stock
         FROM products
         WHERE is_active = true`,
        [LOW_STOCK_THRESHOLD]
      ),
      pool.query("SELECT COALESCE(SUM(total), 0) as total FROM orders WHERE status != 'cancelled' AND created_at::date = CURRENT_DATE"),
      pool.query("SELECT COALESCE(SUM(total), 0) as total FROM orders WHERE status != 'cancelled' AND date_trunc('month', created_at) = date_trunc('month', CURRENT_DATE)"),
      pool.query('SELECT status, COUNT(*)::int as count FROM orders GROUP BY status'),
    ]);

    const recentOrdersResult = await Order.find({}, 1, 6);
    const lowStockProducts = await Product.findLowStock(LOW_STOCK_THRESHOLD, 8);
    const ordersByStatus = {};
    for (const row of ordersByStatusResult.rows) ordersByStatus[row.status] = row.count;

    res.json({
      stats: {
        totalOrders: parseInt(totalOrdersResult.rows[0].count, 10),
        totalRevenue: parseFloat(totalRevenueResult.rows[0].total),
        totalCustomers,
        totalUsers: totalCustomers,
        totalProducts,
        totalCategories,
        inStockProducts: stockResult.rows[0].in_stock || 0,
        lowStockProducts: stockResult.rows[0].low_stock || 0,
        outOfStockProducts: stockResult.rows[0].out_of_stock || 0,
        lowStockCount: stockResult.rows[0].low_stock || 0,
        todayRevenue: parseFloat(todayRevenueResult.rows[0].total),
        monthlyRevenue: parseFloat(monthlyRevenueResult.rows[0].total),
      },
      recentOrders: recentOrdersResult.orders,
      ordersByStatus,
      lowStockProducts,
      lowStockThreshold: LOW_STOCK_THRESHOLD,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAdminProducts(req, res, next) {
  try {
    const { page = 1, limit = 100, search, status } = req.query;
    const filter = {};
    if (search) filter.search = search;
    if (status === 'active') filter.isActive = true;
    if (status === 'inactive') filter.isActive = false;

    const result = await Product.findAll(filter, { createdAt: -1 }, (Number(page) - 1) * Number(limit), Number(limit));
    res.json({
      products: result.products.map(product => ({ ...product, stockStatus: stockStatus(product.stock) })),
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: result.total,
        pages: Math.ceil(result.total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function createAdminProduct(req, res, next) {
  try {
    console.log('=== CREATE ADMIN PRODUCT ===');
    console.log('BODY:', JSON.stringify(safePayloadForLog(req.body), null, 2));
    console.log('CONTENT-TYPE:', req.headers['content-type']);
    console.log('FILES count:', req.files?.length || 0);
    if (req.files?.length) {
      console.log('FILES:', req.files.map(f => ({ originalname: f.originalname, mimetype: f.mimetype, size: f.size, fieldname: f.fieldname })));
    }

    const body = normalizeFormData(req.body);
    const normalized = await normalizeProductInput(body, req.files);
    const validationMessage = validateProductInput(normalized);
    if (validationMessage) {
      console.log('VALIDATION FAILED:', validationMessage);
      console.log('NORMALIZED:', JSON.stringify(normalized, null, 2));
      return res.status(400).json({
        success: false,
        error: validationMessage,
        validationErrors: validationMessage,
        hasFiles: !!(req.files?.length),
        fileCount: req.files?.length || 0,
        contentType: req.headers['content-type'],
        body: safePayloadForLog(body),
        files: req.files?.map(f => ({ originalname: f.originalname, mimetype: f.mimetype, size: f.size, path: f.path, fieldname: f.fieldname })) || [],
      });
    }

    console.log('INSERTING PRODUCT:', JSON.stringify(normalized, null, 2));
    const product = await Product.create(normalized);
    console.log('PRODUCT CREATED:', product.id);
    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product,
    });
  } catch (error) {
    console.error('PRODUCT CREATE ERROR:', error.message);
    console.error('PRODUCT CREATE STACK:', error.stack);
    if (error.code) console.error('PRODUCT CREATE SQL CODE:', error.code);
    if (error.detail) console.error('PRODUCT CREATE SQL DETAIL:', error.detail);
    const status = error.statusCode || 500;
    res.status(status).json({
      success: false,
      error: error.message,
      message: error.message || 'Failed to create product',
      body: safePayloadForLog(req.body),
      files: req.files?.map(f => ({ originalname: f.originalname, mimetype: f.mimetype, size: f.size })) || [],
    });
  }
}

export async function updateAdminProduct(req, res, next) {
  try {
    console.log('=== UPDATE ADMIN PRODUCT ===');
    console.log('BODY:', JSON.stringify(safePayloadForLog(req.body), null, 2));
    console.log('CONTENT-TYPE:', req.headers['content-type']);
    console.log('FILES count:', req.files?.length || 0);
    if (req.files?.length) {
      console.log('FILES:', req.files.map(f => ({ originalname: f.originalname, mimetype: f.mimetype, size: f.size, fieldname: f.fieldname })));
    }

    const body = normalizeFormData(req.body);
    const normalized = await normalizeProductInput(body, req.files);
    const validationMessage = validateProductInput(normalized, true);
    if (validationMessage) {
      console.log('VALIDATION FAILED:', validationMessage);
      return res.status(400).json({
        success: false,
        error: validationMessage,
        validationErrors: validationMessage,
        body: safePayloadForLog(body),
        files: req.files?.map(f => ({ originalname: f.originalname, mimetype: f.mimetype, size: f.size, path: f.path })) || [],
      });
    }

    const product = await Product.updateById(req.params.id, normalized);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    console.log('PRODUCT UPDATED:', product.id);
    res.json({ success: true, message: 'Product updated successfully', product });
  } catch (error) {
    console.error('PRODUCT UPDATE ERROR:', error.message);
    console.error('PRODUCT UPDATE STACK:', error.stack);
    const status = error.statusCode || 500;
    res.status(status).json({
      success: false,
      error: error.message,
      message: error.message || 'Failed to update product',
    });
  }
}

export async function deleteAdminProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    await Product.hardDeleteById(req.params.id);
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
}

export async function toggleProductPopular(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const updated = await Product.updateById(req.params.id, { isPopular: !product.isPopular });
    res.json({
      success: true,
      message: updated.isPopular ? 'Product marked as popular' : 'Product removed from popular',
      product: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function reorderPopularProducts(req, res, next) {
  try {
    const { items } = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ message: 'items array is required' });
    }
    for (const item of items) {
      await Product.updateById(item.id, { popularOrder: item.order });
    }
    res.json({ success: true, message: 'Popular products reordered' });
  } catch (error) {
    next(error);
  }
}

export async function updatePopularSettings(req, res, next) {
  try {
    const { enabled } = req.body;
    await pool.query('UPDATE settings SET value = $1 WHERE key = $2', [enabled ? 'true' : 'false', 'popular_products_enabled']);
    res.json({ success: true, enabled });
  } catch (error) {
    next(error);
  }
}

export async function getPopularSettings(req, res, next) {
  try {
    const { rows } = await pool.query("SELECT value FROM settings WHERE key = 'popular_products_enabled'");
    const enabled = rows.length > 0 ? rows[0].value === 'true' : true;
    res.json({ enabled });
  } catch (error) {
    next(error);
  }
}

export async function bulkDeleteProducts(req, res, next) {
  try {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, error: 'ids array is required' });
    }
    await Product.deleteMany(ids);
    res.json({ success: true, message: `${ids.length} product(s) deleted` });
  } catch (error) {
    next(error);
  }
}

export async function bulkCreateProducts(req, res, next) {
  try {
    const { products } = req.body;
    if (!products || !Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ success: false, error: 'Products array is required' });
    }

    const results = [];
    const errors = [];

    for (let i = 0; i < products.length; i++) {
      const data = products[i];
      try {
        const normalized = await normalizeProductInput(data, []);
        const validationMessage = validateProductInput(normalized, true);
        if (validationMessage) {
          errors.push({ row: i + 1, error: validationMessage, data });
          continue;
        }
        const product = await Product.create(normalized);
        results.push(product);
      } catch (err) {
        errors.push({ row: i + 1, error: err.message, data });
      }
    }

    res.status(201).json({
      success: true,
      message: `${results.length} product(s) created, ${errors.length} error(s)`,
      products: results,
      errors,
    });
  } catch (error) {
    next(error);
  }
}

export async function excelUploadProducts(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Excel file is required' });
    }

    const workbook = XLSX.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

    if (!rows || rows.length === 0) {
      return res.status(400).json({ success: false, error: 'Excel file is empty' });
    }

    // Map Excel columns to product fields
    const mapField = (row, keys) => {
      for (const key of keys) {
        if (row[key] !== undefined && row[key] !== null && String(row[key]).trim() !== '') {
          return String(row[key]).trim();
        }
      }
      return '';
    };

    const mapped = rows.map((row, index) => {
      const name = mapField(row, ['Product Name', 'product_name', 'name', 'ProductName']);
      const price = parseFloat(mapField(row, ['Price', 'price']) || '0');
      const originalPrice = parseFloat(mapField(row, ['Original Price', 'original_price', 'originalPrice', 'MRP']) || '0');
      const discount = mapField(row, ['Discount', 'discount']);
      const stock = parseInt(mapField(row, ['Stock', 'stock', 'quantity']) || '0', 10);
      const categoryName = mapField(row, ['Category', 'category', 'Category Name']);
      const weightsRaw = mapField(row, ['Weights', 'weights']);
      const description = mapField(row, ['Description', 'description', 'desc']);
      const image = mapField(row, ['Image URL', 'image_url', 'image', 'Image']);
      const status = mapField(row, ['Status', 'status']).toLowerCase();
      const featuredRaw = mapField(row, ['Featured Product', 'featured', 'featured_product', 'isFeatured']);

      // Parse weights - can be comma-separated like "250g,500g,1kg"
      let weights = [];
      if (weightsRaw) {
        weights = weightsRaw.split(',').map(w => {
          w = w.trim();
          if (!w) return null;
          return { weight: w, price, originalPrice: originalPrice || null, stock };
        }).filter(Boolean);
      }

      return {
        name,
        price,
        originalPrice: originalPrice > 0 ? originalPrice : null,
        discount,
        stock: isNaN(stock) ? 0 : stock,
        category: categoryName,
        description,
        image,
        status: status === 'inactive' ? 'inactive' : 'active',
        featured: featuredRaw === 'true' || featuredRaw === 'yes' || featuredRaw === '1',
        weights,
        weight: weights.length > 0 ? weights[0].weight : '',
        rating: 0,
        isActive: status !== 'inactive',
      };
    });

    // Preview mode: return parsed data without saving
    if (req.query.preview === 'true') {
      await fs.unlink(req.file.path).catch(() => {});
      return res.json({
        success: true,
        preview: true,
        total: mapped.length,
        products: mapped,
      });
    }

    const results = [];
    const errors = [];

    for (let i = 0; i < mapped.length; i++) {
      const data = mapped[i];
      try {
        const normalized = await normalizeProductInput(data, []);
        const validationMessage = validateProductInput(normalized, true);
        if (validationMessage) {
          errors.push({ row: i + 1, error: validationMessage, name: data.name });
          continue;
        }
        const product = await Product.create(normalized);
        results.push(product);
      } catch (err) {
        errors.push({ row: i + 1, error: err.message, name: data.name });
      }
    }

    await fs.unlink(req.file.path).catch(() => {});

    res.json({
      success: true,
      message: `${results.length} product(s) imported, ${errors.length} error(s)`,
      imported: results.length,
      failed: errors.length,
      total: mapped.length,
      products: results,
      errors,
    });
  } catch (error) {
    next(error);
  }
}

function safePayloadForLog(body) {
  if (!body || typeof body !== 'object') return body;
  const sanitized = { ...body };
  if (sanitized.imageData) sanitized.imageData = `[base64 ${String(sanitized.imageData).length} chars]`;
  return sanitized;
}

function normalizeFormData(body) {
  if (!body || typeof body !== 'object') return body || {};
  const result = { ...body };
  for (const [key, value] of Object.entries(result)) {
    if (value === 'true') result[key] = true;
    else if (value === 'false') result[key] = false;
    else if (value === 'null') result[key] = null;
    else if (value === 'undefined') result[key] = undefined;
  }
  return result;
}

function getImagePathsFromFiles(files) {
  if (!files || !Array.isArray(files) || files.length === 0) return [];
  return files.map(f => `/uploads/products/${f.filename}`);
}

async function saveUploadedProductImage(body) {
  if (!body.imageData) return '';

  const allowed = new Map([
    ['image/jpeg', 'jpg'],
    ['image/jpg', 'jpg'],
    ['image/png', 'png'],
    ['image/webp', 'webp'],
  ]);
  const mime = body.imageMimeType || String(body.imageData).match(/^data:(.*?);base64,/)?.[1];
  const extension = allowed.get(mime);
  if (!extension) {
    const error = new Error('Product image must be JPG, JPEG, PNG or WEBP');
    error.statusCode = 400;
    throw error;
  }

  const base64 = String(body.imageData).replace(/^data:.*?;base64,/, '');
  const buffer = Buffer.from(base64, 'base64');
  if (!buffer.length) {
    const error = new Error('Uploaded image is empty');
    error.statusCode = 400;
    throw error;
  }

  await fs.mkdir(PRODUCT_UPLOAD_DIR, { recursive: true });
  const safeName = String(body.imageFileName || 'product')
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9_-]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'product';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}-${safeName}.${extension}`;
  await fs.writeFile(path.join(PRODUCT_UPLOAD_DIR, filename), buffer);
  return `/uploads/products/${filename}`;
}

async function normalizeProductInput(body, files) {
  let images = [];

  if (files && files.length > 0) {
    images = getImagePathsFromFiles(files);
  }

  if (images.length === 0) {
    const uploadedImage = await saveUploadedProductImage(body);
    const image = uploadedImage || String(body.image || '').trim();
    if (image) images = [image];
  }

  let categoryValue = body.category ?? body.categoryId ?? null;
  if (categoryValue !== null && categoryValue !== undefined && categoryValue !== '') {
    const catId = Number(categoryValue);
    if (!isNaN(catId) && catId > 0) {
      categoryValue = catId;
    } else {
      const catResult = await pool.query('SELECT id FROM categories WHERE LOWER(name) = LOWER($1)', [String(categoryValue).trim()]);
      if (catResult.rows.length > 0) {
        categoryValue = catResult.rows[0].id;
      } else {
        const newCat = await Category.create({ name: String(categoryValue).trim() });
        categoryValue = newCat.id;
      }
    }
  }

  const price = Number(body.price) || 0;
  const rawOriginalPrice = body.originalPrice !== undefined && body.originalPrice !== null && body.originalPrice !== ''
    ? Number(body.originalPrice)
    : null;
  const originalPrice = rawOriginalPrice !== null && !isNaN(rawOriginalPrice) ? rawOriginalPrice : null;

  let weights = [];
  if (body.weights) {
    if (typeof body.weights === 'string') {
      try { weights = JSON.parse(body.weights); } catch { weights = []; }
    } else if (Array.isArray(body.weights)) {
      weights = body.weights;
    }
  }

  return {
    name: String(body.name || '').trim(),
    category: categoryValue,
    description: body.description || '',
    price,
    originalPrice,
    images,
    stock: Number(body.stock ?? 0),
    rating: Number(body.rating ?? 0),
    featured: body.featured === true || body.featured === 'true',
    weight: String(body.weight || ''),
    discount: body.discount || '',
    status: body.status || (body.isActive === false || body.isActive === 'false' ? 'inactive' : 'active'),
    isActive: body.isActive !== undefined ? (body.isActive === true || body.isActive === 'true') : undefined,
    weights,
  };
}

function validateProductInput(product, isUpdate = false) {
  if (!product.name) return 'Product Name is required';
  if (!product.description?.trim()) return 'Description is required';
  if (!product.category && product.category !== 0) return 'Category is required';
  if (typeof product.category === 'number' && (isNaN(product.category) || product.category <= 0)) return 'Category must be a valid category ID';
  if (!Number.isFinite(product.price) || product.price <= 0) return 'Price is required';
  if (product.originalPrice !== null && product.originalPrice !== undefined) {
    if (!Number.isFinite(product.originalPrice) || product.originalPrice < 0) {
      return 'Original Price must be a valid positive number';
    }
  }
  if (!Number.isFinite(product.stock) || product.stock < 0) return 'Stock is required';
  if (!isUpdate && !product.images?.length && !product.image) return 'Product image is required';
  if (!Number.isFinite(product.rating) || product.rating < 0 || product.rating > 5) return 'Rating must be between 0 and 5';
  return '';
}

export async function getAdminOrders(req, res, next) {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 50;
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const result = await Order.find(filter, page, limit);
    res.json({
      orders: result.orders,
      pagination: {
        page,
        limit,
        total: result.total,
        pages: Math.ceil(result.total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateAdminOrderStatus(req, res, next) {
  try {
    const { status, description } = req.body;
    const order = await Order.updateById(req.params.id, { status });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    await Order.addTrackingEvent(req.params.id, {
      status,
      label: status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      description: description || `Order status changed to ${status}`,
    });

    res.json(await Order.findById(req.params.id));
  } catch (error) {
    next(error);
  }
}

export async function getCustomers(req, res, next) {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 50;
    const result = await findCustomerSummaries({ search: req.query.search || '', page, limit });
    res.json({
      customers: result.customers,
      pagination: {
        page,
        limit,
        total: result.total,
        pages: Math.ceil(result.total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getRevenueAnalytics(req, res, next) {
  try {
    const [daily, weekly, monthly, yearly, summary, topSelling] = await Promise.all([
      salesSeries("created_at >= CURRENT_DATE - INTERVAL '13 days'", "to_char(created_at::date, 'DD Mon')", 'created_at::date'),
      salesSeries("created_at >= CURRENT_DATE - INTERVAL '11 weeks'", "to_char(date_trunc('week', created_at), 'DD Mon')", "date_trunc('week', created_at)"),
      salesSeries("created_at >= CURRENT_DATE - INTERVAL '11 months'", "to_char(date_trunc('month', created_at), 'Mon YYYY')", "date_trunc('month', created_at)"),
      salesSeries("created_at >= CURRENT_DATE - INTERVAL '4 years'", "to_char(date_trunc('year', created_at), 'YYYY')", "date_trunc('year', created_at)"),
      pool.query("SELECT COALESCE(SUM(total), 0)::float as revenue, COUNT(*)::int as orders, COALESCE(AVG(total), 0)::float as average_order_value FROM orders WHERE status != 'cancelled'"),
      pool.query(
        `SELECT oi.product_id, oi.name, SUM(oi.quantity)::int as quantity, SUM(oi.price * oi.quantity)::float as revenue
         FROM order_items oi
         JOIN orders o ON o.id = oi.order_id
         WHERE o.status != 'cancelled'
         GROUP BY oi.product_id, oi.name
         ORDER BY quantity DESC
         LIMIT 5`
      ),
    ]);

    res.json({
      summary: {
        totalRevenue: Number(summary.rows[0].revenue || 0),
        totalOrders: summary.rows[0].orders || 0,
        averageOrderValue: Number(summary.rows[0].average_order_value || 0),
      },
      dailySales: daily,
      weeklySales: weekly,
      monthlySales: monthly,
      yearlySales: yearly,
      topSellingProducts: topSelling.rows,
    });
  } catch (error) {
    next(error);
  }
}

async function salesSeries(where, labelSql, groupSql) {
  const { rows } = await pool.query(
    `SELECT ${labelSql} as label, COALESCE(SUM(total), 0)::float as revenue, COUNT(*)::int as orders
     FROM orders
     WHERE status != 'cancelled' AND ${where}
     GROUP BY ${groupSql}
     ORDER BY ${groupSql} ASC`
  );
  return rows;
}

export async function getInventory(req, res, next) {
  try {
    const productsResult = await Product.findAll({}, { createdAt: -1 }, 0, 500);
    const products = productsResult.products.map(product => ({ ...product, stockStatus: stockStatus(product.stock) }));
    res.json({
      threshold: LOW_STOCK_THRESHOLD,
      products,
      lowStockProducts: products.filter(product => product.stockStatus === 'low_stock'),
      outOfStockProducts: products.filter(product => product.stockStatus === 'out_of_stock'),
      alerts: products
        .filter(product => product.stockStatus !== 'in_stock')
        .map(product => ({
          id: `stock-${product.id}`,
          type: product.stockStatus,
          title: product.stockStatus === 'out_of_stock' ? 'Out of stock' : 'Low stock',
          message: `${product.name} has ${product.stock} units left`,
          productId: product.id,
          createdAt: product.updatedAt,
        })),
    });
  } catch (error) {
    next(error);
  }
}

export async function getNotifications(req, res, next) {
  try {
    const [recentOrders, lowStockProducts, recentCustomers] = await Promise.all([
      Order.find({}, 1, 5),
      Product.findLowStock(LOW_STOCK_THRESHOLD, 10),
      findCustomerSummaries({ page: 1, limit: 5 }),
    ]);

    const notifications = [
      ...recentOrders.orders.map(order => ({
        id: `order-${order.id}`,
        type: 'new_order',
        title: 'New order',
        message: `Order #${String(order.id).slice(-6).toUpperCase()} for Rs ${Number(order.total || 0).toLocaleString('en-IN')}`,
        createdAt: order.createdAt,
      })),
      ...lowStockProducts.map(product => ({
        id: `stock-${product.id}`,
        type: product.stock <= 0 ? 'out_of_stock' : 'low_stock',
        title: product.stock <= 0 ? 'Out of stock' : 'Low stock alert',
        message: `${product.name} has ${product.stock} units left`,
        createdAt: product.updatedAt,
      })),
      ...recentCustomers.customers.map(customer => ({
        id: `customer-${customer.id}`,
        type: 'new_customer',
        title: 'New customer registration',
        message: `${customer.name} joined the store`,
        createdAt: customer.createdAt,
      })),
    ].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    res.json({ notifications });
  } catch (error) {
    next(error);
  }
}
