import * as Category from '../models/Category.js';
import pool from '../config/db.js';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CATEGORY_UPLOAD_DIR = path.resolve(__dirname, '..', '..', 'uploads', 'products');

async function saveCategoryImage(body) {
  if (!body.imageData) return (body.image || '').trim();

  const allowed = new Map([
    ['image/jpeg', 'jpg'],
    ['image/jpg', 'jpg'],
    ['image/png', 'png'],
    ['image/webp', 'webp'],
  ]);
  const mime = body.imageMimeType || String(body.imageData).match(/^data:(.*?);base64,/)?.[1];
  const extension = allowed.get(mime);
  if (!extension) {
    const error = new Error('Category image must be JPG, JPEG, PNG or WEBP');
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

  await fs.mkdir(CATEGORY_UPLOAD_DIR, { recursive: true });
  const safeName = String(body.imageFileName || 'category')
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9_-]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'category';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}-${safeName}.${extension}`;
  await fs.writeFile(path.join(CATEGORY_UPLOAD_DIR, filename), buffer);
  return `/uploads/products/${filename}`;
}

export async function getCategories(req, res, next) {
  try {
    const categories = await Category.findAll({ isActive: true }, { displayOrder: 1 });
    const { rows } = await pool.query(
      'SELECT category_id, COUNT(*)::int as product_count FROM products WHERE is_active = true AND category_id IS NOT NULL GROUP BY category_id'
    );
    const countMap = {};
    for (const row of rows) countMap[row.category_id] = row.product_count;
    const result = categories.map(cat => {
      const imageUrl = cat.image || cat.icon || '';
      return {
        ...cat,
        image: imageUrl,
        icon: cat.icon || '',
        displayOrder: cat.displayOrder ?? 0,
        count: countMap[cat.id] || 0,
        productCount: countMap[cat.id] || 0,
      };
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function createCategory(req, res, next) {
  try {
    const body = { ...req.body };
    const savedImage = await saveCategoryImage(body);
    body.image = savedImage;
    delete body.imageData;
    delete body.imageFileName;
    delete body.imageMimeType;
    const category = await Category.create(body);
    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const body = { ...req.body };
    const savedImage = await saveCategoryImage(body);
    if (savedImage) body.image = savedImage;
    delete body.imageData;
    delete body.imageFileName;
    delete body.imageMimeType;

    const category = await Category.updateById(req.params.id, body);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.json(category);
  } catch (error) {
    next(error);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    await pool.query('UPDATE products SET category_id = NULL, is_active = false, is_popular = false WHERE category_id = $1', [req.params.id]);
    const category = await Category.deleteById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.json({ message: 'Category deleted. Associated products deactivated.' });
  } catch (error) {
    next(error);
  }
}
