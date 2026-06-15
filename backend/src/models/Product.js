import pool from '../config/db.js';

function rowToProduct(row) {
  if (!row) return null;
  const stock = Number(row.stock || 0);
  const lowStockThreshold = Number(process.env.LOW_STOCK_THRESHOLD || 5);
  const stockStatus = stock <= 0 ? 'out_of_stock' : stock <= lowStockThreshold ? 'low_stock' : 'in_stock';
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    description: row.description,
    price: parseFloat(row.price),
    originalPrice: row.original_price ? parseFloat(row.original_price) : null,
    images: row.images || [],
    category: row.category_id ? { _id: row.category_id, name: row.category_name || '' } : null,
    categoryId: row.category_id,
    stock,
    stockQuantity: stock,
    stockStatus,
    rating: parseFloat(row.rating),
    reviewsCount: row.reviews_count,
    featured: Boolean(row.featured),
    discount: row.discount,
    discountPrice: row.original_price ? parseFloat(row.original_price) : null,
    weight: row.weight || '',
    weights: row.weights_data || [],
    status: row.is_active ? 'active' : 'inactive',
    isActive: row.is_active,
    isPopular: Boolean(row.is_popular),
    popularOrder: row.popular_order != null ? Number(row.popular_order) : 0,
    colors: row.colors || [],
    sizes: row.sizes || [],
    tags: row.tags || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function find(filter = {}) {
  let sql = `
    SELECT p.*, c.name as category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE 1=1
  `;
  const values = [];
  let idx = 1;

  if (filter.isActive !== undefined) {
    sql += ` AND p.is_active = $${idx++}`;
    values.push(filter.isActive);
  }
  if (filter.category) {
    const catId = parseInt(filter.category, 10);
    if (!isNaN(catId)) {
      sql += ` AND p.category_id = $${idx++}`;
      values.push(catId);
    }
  }
  if (filter.price) {
    if (filter.price.$gte !== undefined) {
      sql += ` AND p.price >= $${idx++}`;
      values.push(filter.price.$gte);
    }
    if (filter.price.$lte !== undefined) {
      sql += ` AND p.price <= $${idx++}`;
      values.push(filter.price.$lte);
    }
  }
  if (filter.search) {
    sql += ` AND (to_tsvector('english', p.name || ' ' || p.description || ' ' || COALESCE(array_to_string(p.tags, ' '), '')) @@ plainto_tsquery('english', $${idx++}))`;
    values.push(filter.search);
  }
  if (filter.$or) {
    const orConditions = [];
    for (const condition of filter.$or) {
      for (const [field, val] of Object.entries(condition)) {
        if (val.$regex) {
          if (field === 'tags') {
            orConditions.push(`EXISTS (SELECT 1 FROM unnest(p.tags) tag WHERE tag ILIKE $${idx})`);
          } else {
            orConditions.push(`p.${field} ILIKE $${idx}`);
          }
          values.push(val.$regex.replace('.*', '%').replace(/^\^?/, '%').replace(/\$$/, '%'));
          idx++;
        }
      }
    }
    if (orConditions.length > 0) {
      sql += ` AND (${orConditions.join(' OR ')})`;
    }
  }

  return { sql, values };
}

export async function findAll(filter = {}, sort = {}, skip = 0, limit = 20) {
  const { sql: whereSql, values } = await find(filter);
  const andIndex = whereSql.indexOf('AND');
  const conditionsSql = andIndex === -1 ? '' : ` ${whereSql.substring(andIndex)}`;

  let orderBy = 'ORDER BY p.created_at DESC';
  if (sort.price === 1) orderBy = 'ORDER BY p.price ASC';
  else if (sort.price === -1) orderBy = 'ORDER BY p.price DESC';
  else if (sort.rating === -1) orderBy = 'ORDER BY p.rating DESC';
  else if (sort.createdAt === -1) orderBy = 'ORDER BY p.created_at DESC';

  const countResult = await pool.query(
    `SELECT COUNT(*) FROM products p WHERE 1=1${conditionsSql}`,
    values
  );
  const total = parseInt(countResult.rows[0].count, 10);

  const { rows } = await pool.query(
    `SELECT p.*, c.name as category_name,
      COALESCE(
        (SELECT jsonb_agg(jsonb_build_object('id', pw.id, 'weight', pw.weight, 'price', pw.price, 'originalPrice', pw.original_price, 'stock', pw.stock) ORDER BY pw.id)
         FROM product_weights pw WHERE pw.product_id = p.id),
        '[]'::jsonb
      ) as weights_data
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1${conditionsSql} ${orderBy} OFFSET $${values.length + 1} LIMIT $${values.length + 2}`,
    [...values, skip, limit]
  );

  return {
    products: await Promise.all(rows.map(async (row) => {
      const product = rowToProduct(row);
      if (!product.weights || product.weights.length === 0) {
        product.weights = [];
      }
      return product;
    })),
    total,
  };
}

export async function findById(id) {
  const { rows } = await pool.query(
    `SELECT p.*, c.name as category_name,
      COALESCE(
        (SELECT jsonb_agg(jsonb_build_object('id', pw.id, 'weight', pw.weight, 'price', pw.price, 'originalPrice', pw.original_price, 'stock', pw.stock) ORDER BY pw.id)
         FROM product_weights pw WHERE pw.product_id = p.id),
        '[]'::jsonb
      ) as weights_data
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = $1`,
    [id]
  );
  return rowToProduct(rows[0]);
}

export async function create(data) {
  const name = String(data.name || '').trim();
  const description = String(data.description || '');
  const price = Number(data.price) || 0;
  const originalPrice = data.originalPrice != null && data.originalPrice !== '' ? Number(data.originalPrice) : null;
  const images = Array.isArray(data.images) ? data.images : (data.image ? [data.image] : []);
  const category = data.category != null ? Number(data.category) : null;
  const stock = Number(data.stock ?? data.stockQuantity ?? 0);
  const rating = Number(data.rating ?? 0);
  const reviewsCount = Number(data.reviewsCount ?? 0);
  const featured = Boolean(data.featured);
  const discount = data.discount ? String(data.discount) : null;
  const weight = String(data.weight || '');
  const active = data.status ? data.status === 'active' : data.isActive !== false;
  const tags = Array.isArray(data.tags) ? data.tags : [];
  const colors = Array.isArray(data.colors) ? data.colors : [];
  const sizes = Array.isArray(data.sizes) ? data.sizes : [];

  const { rows } = await pool.query(
    `INSERT INTO products (name, description, price, original_price, images, category_id, stock, rating, reviews_count, featured, discount, weight, is_active, tags, colors, sizes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
     RETURNING *`,
    [name, description, price, originalPrice, images, category, stock, rating, reviewsCount, featured, discount, weight, active, tags, JSON.stringify(colors), sizes]
  );
  const product = rowToProduct(rows[0]);

  // Insert product weights if provided
  if (data.weights && Array.isArray(data.weights) && data.weights.length > 0) {
    for (const w of data.weights) {
      if (w.weight && w.weight.trim()) {
        await pool.query(
          `INSERT INTO product_weights (product_id, weight, price, original_price, stock)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (product_id, weight) DO UPDATE SET price = EXCLUDED.price, original_price = EXCLUDED.original_price, stock = EXCLUDED.stock`,
          [product.id, String(w.weight).trim(), Number(w.price) || 0, w.originalPrice != null ? Number(w.originalPrice) : null, Number(w.stock) || 0]
        );
      }
    }
  }

  // If no weights provided but weight field exists, create a single weight entry
  if ((!data.weights || !Array.isArray(data.weights) || data.weights.length === 0) && weight) {
    await pool.query(
      `INSERT INTO product_weights (product_id, weight, price, original_price, stock)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (product_id, weight) DO NOTHING`,
      [product.id, weight, price, originalPrice, stock]
    );
  }

  return findById(product.id);
}

export async function updateById(id, data) {
  const fields = [];
  const values = [];
  let idx = 1;

  const map = {
    name: 'name', description: 'description', price: 'price',
    originalPrice: 'original_price', discountPrice: 'original_price', images: 'images', category: 'category_id',
    stock: 'stock', rating: 'rating', reviewsCount: 'reviews_count',
    stockQuantity: 'stock', featured: 'featured', discount: 'discount', weight: 'weight', tags: 'tags', isActive: 'is_active',
    isPopular: 'is_popular', popularOrder: 'popular_order',
    colors: 'colors', sizes: 'sizes',
  };

  for (const [key, value] of Object.entries(data)) {
    const col = map[key];
    if (col && value !== undefined && value !== null) {
      if (key === 'images' && Array.isArray(value) && value.length === 0) continue;
      if (key !== 'images' && value === '') continue;
      const normalized = key === 'category' ? Number(value) : value;
      fields.push(`${col} = $${idx++}`);
      values.push(key === 'colors' || key === 'sizes' ? JSON.stringify(value) : normalized);
    }
  }
  if (data.status !== undefined) {
    fields.push(`is_active = $${idx++}`);
    values.push(data.status === 'active');
  }

  if (fields.length === 0 && (!data.weights || !Array.isArray(data.weights))) return findById(id);

  if (fields.length > 0) {
    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    await pool.query(
      `UPDATE products SET ${fields.join(', ')} WHERE id = $${idx}`,
      values
    );
  }

  // Update product weights if provided
  if (data.weights && Array.isArray(data.weights)) {
    await pool.query('DELETE FROM product_weights WHERE product_id = $1', [id]);
    for (const w of data.weights) {
      if (w.weight && w.weight.trim()) {
        await pool.query(
          `INSERT INTO product_weights (product_id, weight, price, original_price, stock)
           VALUES ($1, $2, $3, $4, $5)`,
          [id, String(w.weight).trim(), Number(w.price) || 0, w.originalPrice != null ? Number(w.originalPrice) : null, Number(w.stock) || 0]
        );
      }
    }
  }

  return findById(id);
}

export async function countDocuments(filter = {}) {
  const { sql: whereSql, values } = await find(filter);
  const andIndex = whereSql.indexOf('AND');
  const conditionsSql = andIndex === -1 ? '' : ` ${whereSql.substring(andIndex)}`;
  const { rows } = await pool.query(
    `SELECT COUNT(*) FROM products p WHERE 1=1${conditionsSql}`,
    values
  );
  return parseInt(rows[0].count, 10);
}

export async function updateStock(id, delta) {
  const { rows } = await pool.query(
    'UPDATE products SET stock = stock + $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
    [delta, id]
  );
  return rowToProduct(rows[0]);
}

export async function findLowStock(threshold = 5, limit = 10) {
  const { rows } = await pool.query(
    `SELECT p.*, c.name as category_name,
      COALESCE(
        (SELECT jsonb_agg(jsonb_build_object('id', pw.id, 'weight', pw.weight, 'price', pw.price, 'originalPrice', pw.original_price, 'stock', pw.stock) ORDER BY pw.id)
         FROM product_weights pw WHERE pw.product_id = p.id),
        '[]'::jsonb
      ) as weights_data
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_active = true AND p.stock <= $1 LIMIT $2`,
    [threshold, limit]
  );
  return rows.map(rowToProduct);
}

export async function findPopular(limit = 20) {
  const { rows } = await pool.query(
    `SELECT p.*, c.name as category_name,
      COALESCE(
        (SELECT jsonb_agg(jsonb_build_object('id', pw.id, 'weight', pw.weight, 'price', pw.price, 'originalPrice', pw.original_price, 'stock', pw.stock) ORDER BY pw.id)
         FROM product_weights pw WHERE pw.product_id = p.id),
        '[]'::jsonb
      ) as weights_data
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_active = true AND p.is_popular = true ORDER BY p.popular_order ASC, p.name ASC LIMIT $1`,
    [limit]
  );
  return rows.map(rowToProduct);
}

export async function findWeightsByProduct(productId) {
  const { rows } = await pool.query(
    'SELECT id, weight, price, original_price, stock FROM product_weights WHERE product_id = $1 ORDER BY id',
    [productId]
  );
  return rows.map(r => ({
    id: r.id,
    weight: r.weight,
    price: parseFloat(r.price),
    originalPrice: r.original_price ? parseFloat(r.original_price) : null,
    stock: Number(r.stock),
  }));
}

export async function createBulk(productsData) {
  const created = [];
  for (const data of productsData) {
    const product = await create(data);
    created.push(product);
  }
  return created;
}

export async function hardDeleteById(id) {
  await pool.query('DELETE FROM product_weights WHERE product_id = $1', [id]);
  await pool.query('DELETE FROM cart_items WHERE product_id = $1', [id]);
  await pool.query('UPDATE products SET is_popular = false WHERE id = $1 AND is_popular = true', [id]);
  const { rows } = await pool.query(
    'DELETE FROM products WHERE id = $1 RETURNING *',
    [id]
  );
  return rowToProduct(rows[0]);
}

export async function deleteMany(ids) {
  if (!ids || !Array.isArray(ids) || ids.length === 0) return [];
  const placeholders = ids.map((_, i) => `$${i + 1}`).join(', ');
  await pool.query(
    `DELETE FROM product_weights WHERE product_id IN (${placeholders})`,
    ids
  );
  await pool.query(
    `DELETE FROM cart_items WHERE product_id IN (${placeholders})`,
    ids
  );
  await pool.query(
    `UPDATE products SET is_popular = false WHERE id IN (${placeholders}) AND is_popular = true`,
    ids
  );
  const { rows } = await pool.query(
    `DELETE FROM products WHERE id IN (${placeholders}) RETURNING *`,
    ids
  );
  return rows.map(rowToProduct);
}
