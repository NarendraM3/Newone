import * as Banner from '../models/Banner.js';
import path from 'path';
import fs from 'fs/promises';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BANNER_UPLOAD_DIR = path.resolve(__dirname, '..', '..', 'uploads', 'products');

async function saveBannerImage(body) {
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
    const error = new Error('Banner image must be JPG, JPEG, PNG or WEBP');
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

  await fs.mkdir(BANNER_UPLOAD_DIR, { recursive: true });
  const safeName = String(body.imageFileName || 'banner')
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9_-]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'banner';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}-${safeName}.${extension}`;
  await fs.writeFile(path.join(BANNER_UPLOAD_DIR, filename), buffer);
  return `/uploads/products/${filename}`;
}

export async function getBanners(req, res, next) {
  try {
    const filter = req.query.admin === 'true' ? {} : { isActive: true };
    const banners = await Banner.findAll(filter, { displayOrder: 1 });
    res.json(banners);
  } catch (error) {
    next(error);
  }
}

export async function createBanner(req, res, next) {
  try {
    const body = { ...req.body };
    const savedImage = await saveBannerImage(body);
    body.image = savedImage;
    delete body.imageData;
    delete body.imageFileName;
    delete body.imageMimeType;
    const banner = await Banner.create(body);
    res.status(201).json(banner);
  } catch (error) {
    next(error);
  }
}

export async function updateBanner(req, res, next) {
  try {
    const body = { ...req.body };
    const savedImage = await saveBannerImage(body);
    if (savedImage) body.image = savedImage;
    delete body.imageData;
    delete body.imageFileName;
    delete body.imageMimeType;

    const banner = await Banner.updateById(req.params.id, body);
    if (!banner) {
      return res.status(404).json({ message: 'Banner not found' });
    }
    res.json(banner);
  } catch (error) {
    next(error);
  }
}

export async function deleteBanner(req, res, next) {
  try {
    const banner = await Banner.deleteById(req.params.id);
    if (!banner) {
      return res.status(404).json({ message: 'Banner not found' });
    }
    res.json({ message: 'Banner deleted' });
  } catch (error) {
    next(error);
  }
}
