import pool from '../config/db.js';

function rowToProduct(row) {
  if (!row) return null;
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
    stock: row.stock,
    rating: parseFloat(row.rating),
    reviewsCount: row.reviews_count,
    discount: row.discount,
    isActive: row.is_active,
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

  let orderBy = 'ORDER BY p.created_at DESC';
  if (sort.price === 1) orderBy = 'ORDER BY p.price ASC';
  else if (sort.price === -1) orderBy = 'ORDER BY p.price DESC';
  else if (sort.rating === -1) orderBy = 'ORDER BY p.rating DESC';
  else if (sort.createdAt === -1) orderBy = 'ORDER BY p.created_at DESC';

  const countResult = await pool.query(
    `SELECT COUNT(*) FROM products p WHERE 1=1${whereSql.substring(whereSql.indexOf('AND'))}`,
    values
  );
  const total = parseInt(countResult.rows[0].count, 10);

  const { rows } = await pool.query(
    `SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE 1=1${whereSql.substring(whereSql.indexOf('AND'))} ${orderBy} OFFSET $${values.length + 1} LIMIT $${values.length + 2}`,
    [...values, skip, limit]
  );

  return {
    products: rows.map(rowToProduct),
    total,
  };
}

export async function findById(id) {
  const { rows } = await pool.query(
    `SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = $1`,
    [id]
  );
  return rowToProduct(rows[0]);
}

export async function create(data) {
  const { name, description, price, originalPrice, images, category, stock, rating, reviewsCount, discount, tags, colors, sizes } = data;
  const { rows } = await pool.query(
    `INSERT INTO products (name, description, price, original_price, images, category_id, stock, rating, reviews_count, discount, tags, colors, sizes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
     RETURNING *`,
    [name, description, price, originalPrice || null, images || [], category || null, stock || 0, rating || 0, reviewsCount || 0, discount || null, tags || [], JSON.stringify(colors || []), sizes || []]
  );
  return rowToProduct(rows[0]);
}

export async function updateById(id, data) {
  const fields = [];
  const values = [];
  let idx = 1;

  const map = {
    name: 'name', description: 'description', price: 'price',
    originalPrice: 'original_price', images: 'images', category: 'category_id',
    stock: 'stock', rating: 'rating', reviewsCount: 'reviews_count',
    discount: 'discount', tags: 'tags', isActive: 'is_active',
  };

  for (const [key, value] of Object.entries(data)) {
    const col = map[key];
    if (col && value !== undefined) {
      fields.push(`${col} = $${idx++}`);
      values.push(key === 'colors' || key === 'sizes' ? JSON.stringify(value) : value);
    }
  }

  if (fields.length === 0) return findById(id);

  fields.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id);

  const { rows } = await pool.query(
    `UPDATE products SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
    values
  );
  return rowToProduct(rows[0]);
}

export async function countDocuments(filter = {}) {
  const { sql: whereSql, values } = await find(filter);
  const { rows } = await pool.query(
    `SELECT COUNT(*) FROM products p WHERE 1=1${whereSql.substring(whereSql.indexOf('AND'))}`,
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
    `SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.is_active = true AND p.stock <= $1 LIMIT $2`,
    [threshold, limit]
  );
  return rows.map(rowToProduct);
}
