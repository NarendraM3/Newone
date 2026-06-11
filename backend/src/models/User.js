import bcrypt from 'bcryptjs';
import pool from '../config/db.js';

export function rowToUser(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    avatar: row.avatar,
    role: row.role,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function findById(id) {
  const { rows } = await pool.query(
    'SELECT id, name, email, phone, avatar, role, created_at, updated_at FROM users WHERE id = $1',
    [id]
  );
  return rowToUser(rows[0]);
}

export async function findByIdWithPassword(id) {
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  return rows[0] || null;
}

export async function findByEmail(email) {
  const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  return rows[0] || null;
}

export async function create(data) {
  const { name, email, password, phone, role = 'user' } = data;
  const hashedPassword = await bcrypt.hash(password, 12);
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password, phone, role) VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, email, phone, avatar, role, created_at, updated_at`,
    [name, email, hashedPassword, phone || null, role]
  );
  return rowToUser(rows[0]);
}

export async function updateById(id, data) {
  const fields = [];
  const values = [];
  let idx = 1;
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      const col = key === 'avatar' ? 'avatar' : key;
      fields.push(`${col} = $${idx++}`);
      values.push(value);
    }
  }
  if (fields.length === 0) return findById(id);
  values.push(id);
  const { rows } = await pool.query(
    `UPDATE users SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${idx}
     RETURNING id, name, email, phone, avatar, role, created_at, updated_at`,
    values
  );
  return rowToUser(rows[0]);
}

export async function getWishlist(userId) {
  const { rows } = await pool.query(
    'SELECT product_id FROM user_wishlist WHERE user_id = $1',
    [userId]
  );
  return rows.map(r => r.product_id);
}

export async function addToWishlist(userId, productId) {
  await pool.query(
    'INSERT INTO user_wishlist (user_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [userId, productId]
  );
  return getWishlist(userId);
}

export async function removeFromWishlist(userId, productId) {
  await pool.query(
    'DELETE FROM user_wishlist WHERE user_id = $1 AND product_id = $2',
    [userId, productId]
  );
  return getWishlist(userId);
}

export async function countByRole(role) {
  const { rows } = await pool.query('SELECT COUNT(*) FROM users WHERE role = $1', [role]);
  return parseInt(rows[0].count, 10);
}
