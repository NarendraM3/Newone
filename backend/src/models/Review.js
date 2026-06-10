import pool from '../config/db.js';

function rowToReview(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    product: row.product_id,
    user: row.user_id ? { _id: row.user_id, name: row.user_name, avatar: row.user_avatar } : null,
    rating: row.rating,
    title: row.title,
    comment: row.comment,
    images: row.images || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function findByProduct(productId, page = 1, limit = 10) {
  const skip = (page - 1) * limit;

  const countResult = await pool.query(
    'SELECT COUNT(*) FROM reviews WHERE product_id = $1',
    [productId]
  );
  const total = parseInt(countResult.rows[0].count, 10);

  const { rows } = await pool.query(
    `SELECT r.*, u.name as user_name, u.avatar as user_avatar
     FROM reviews r
     LEFT JOIN users u ON r.user_id = u.id
     WHERE r.product_id = $1
     ORDER BY r.created_at DESC
     OFFSET $2 LIMIT $3`,
    [productId, skip, limit]
  );

  return {
    reviews: rows.map(rowToReview),
    total,
  };
}

export async function findOne(filter = {}) {
  let sql = 'SELECT r.*, u.name as user_name, u.avatar as user_avatar FROM reviews r LEFT JOIN users u ON r.user_id = u.id WHERE 1=1';
  const values = [];
  let idx = 1;

  if (filter.product) {
    sql += ` AND r.product_id = $${idx++}`;
    values.push(filter.product);
  }
  if (filter.user) {
    sql += ` AND r.user_id = $${idx++}`;
    values.push(filter.user);
  }

  const { rows } = await pool.query(sql, values);
  return rowToReview(rows[0]);
}

export async function create(data) {
  const { product, user, rating, title, comment, images } = data;
  const { rows } = await pool.query(
    `INSERT INTO reviews (product_id, user_id, rating, title, comment, images)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [product, user, rating, title || '', comment, images || []]
  );
  return findOne({ product, user });
}

export async function getRatingDistribution(productId) {
  const { rows } = await pool.query(
    'SELECT rating, COUNT(*)::int as count FROM reviews WHERE product_id = $1 GROUP BY rating ORDER BY rating DESC',
    [productId]
  );

  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const row of rows) {
    distribution[row.rating] = parseInt(row.count, 10);
  }
  return distribution;
}

export async function getAverageRating(productId) {
  const { rows } = await pool.query(
    'SELECT COALESCE(AVG(rating), 0) as avg, COUNT(*)::int as count FROM reviews WHERE product_id = $1',
    [productId]
  );
  return {
    averageRating: parseFloat(rows[0].avg),
    totalReviews: parseInt(rows[0].count, 10),
  };
}

export async function updateProductRating(productId) {
  const stats = await getAverageRating(productId);
  await pool.query(
    'UPDATE products SET rating = $1, reviews_count = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3',
    [Math.round(stats.averageRating * 10) / 10, stats.totalReviews, productId]
  );
  return stats;
}

export async function updateById(id, data) {
  const fields = [];
  const values = [];
  let idx = 1;

  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      fields.push(`${key} = $${idx++}`);
      values.push(value);
    }
  }

  if (fields.length === 0) return findById(id);
  fields.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id);

  const { rows } = await pool.query(
    `UPDATE reviews SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
    values
  );
  return rowToReview(rows[0]);
}
