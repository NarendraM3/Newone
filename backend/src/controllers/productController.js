import * as Product from '../models/Product.js';
import pool from '../config/db.js';

export async function getProducts(req, res, next) {
  try {
    const { page = 1, limit = 20, category, minPrice, maxPrice, sort, search } = req.query;

    const filter = { isActive: true };
    if (category) {
      const catId = parseInt(category, 10);
      if (!isNaN(catId)) filter.category = catId;
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (search) {
      filter.search = search;
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    else if (sort === 'price_desc') sortOption = { price: -1 };
    else if (sort === 'rating') sortOption = { rating: -1 };
    else if (sort === 'newest') sortOption = { createdAt: -1 };

    const skip = (Number(page) - 1) * Number(limit);

    const result = await Product.findAll(filter, sortOption, skip, Number(limit));

    res.json({
      products: result.products,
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

export async function getPopularProducts(req, res, next) {
  try {
    const limit = parseInt(req.query.limit, 10) || 20;
    const { rows } = await pool.query("SELECT value FROM settings WHERE key = 'popular_products_enabled'");
    const enabled = rows.length > 0 ? rows[0].value === 'true' : true;
    if (!enabled) return res.json({ products: [] });
    const products = await Product.findPopular(limit);
    res.json({ products });
  } catch (error) {
    next(error);
  }
}

export async function getProductById(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product || !product.isActive) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    next(error);
  }
}

export async function createProduct(req, res, next) {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const product = await Product.updateById(req.params.id, req.body);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    next(error);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const product = await Product.updateById(req.params.id, { isActive: false });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    await pool.query('DELETE FROM cart_items WHERE product_id = $1', [req.params.id]);
    res.json({ message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
}
