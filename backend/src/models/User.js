import bcrypt from 'bcryptjs';
import pool from '../config/db.js';

export function rowToUser(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name || row.full_name,
    fullName: row.name || row.full_name,
    email: row.email,
    phone: row.phone,
    mobileNumber: row.phone || row.mobile_number,
    avatar: row.avatar,
    role: row.role,
    isVerified: row.is_verified,
    mobileVerified: row.mobile_verified ?? row.phone_verified ?? row.is_verified,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function findById(id) {
  const { rows } = await pool.query(
    'SELECT id, name, email, phone, avatar, role, is_verified, mobile_verified, created_at, updated_at FROM users WHERE id = $1',
    [id]
  );
  return rowToUser(rows[0]);
}

export async function findByIdWithPassword(id) {
  const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  return rows[0] || null;
}

export async function findByEmail(email) {
  const { rows } = await pool.query('SELECT * FROM users WHERE LOWER(email) = LOWER($1)', [email]);
  return rows[0] || null;
}

export async function findByPhone(phone) {
  const { rows } = await pool.query('SELECT * FROM users WHERE phone = $1', [phone]);
  return rows[0] || null;
}

export async function findByEmailOrUsername(credential) {
  const normalized = String(credential || '').trim();
  const digits = normalized.replace(/\D/g, '');
  const { rows } = await pool.query(
    `SELECT *
     FROM users
     WHERE LOWER(email) = LOWER($1)
        OR phone = $2
        OR name = $1
     LIMIT 1`,
    [normalized, digits.length === 10 ? digits : normalized]
  );
  return rows[0] || null;
}

export async function create(data) {
  const { name, email, password, phone, role = 'customer' } = data;
  const hashedPassword = await bcrypt.hash(password, 12);
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password, phone, role, is_verified, mobile_verified)
     VALUES ($1, LOWER($2), $3, $4, $5, true, true)
     RETURNING id, name, email, phone, avatar, role, is_verified, mobile_verified, created_at, updated_at`,
    [name, email, hashedPassword, phone || null, role]
  );
  return rowToUser(rows[0]);
}

export async function createFederated(data) {
  const { name, email, phone, avatar = '', role = 'customer' } = data;
  const randomPassword = cryptoRandomPassword();
  const hashedPassword = await bcrypt.hash(randomPassword, 12);
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password, phone, avatar, role, is_verified, mobile_verified)
     VALUES ($1, LOWER($2), $3, $4, $5, $6, true, $7)
     RETURNING id, name, email, phone, avatar, role, is_verified, mobile_verified, created_at, updated_at`,
    [name, email, hashedPassword, phone || null, avatar, role, Boolean(phone)]
  );
  return rowToUser(rows[0]);
}

function cryptoRandomPassword() {
  return `firebase:${Date.now()}:${Math.random().toString(36).slice(2)}`;
}

export async function createRefreshToken(userId, tokenHash, expiresAt) {
  const { rows } = await pool.query(
    `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [userId, tokenHash, expiresAt]
  );
  return rows[0];
}

export async function findRefreshToken(tokenHash) {
  const { rows } = await pool.query(
    `SELECT *
     FROM refresh_tokens
     WHERE token_hash = $1
       AND revoked_at IS NULL
       AND expires_at > CURRENT_TIMESTAMP
     LIMIT 1`,
    [tokenHash]
  );
  return rows[0] || null;
}

export async function revokeRefreshToken(tokenHash) {
  await pool.query(
    'UPDATE refresh_tokens SET revoked_at = CURRENT_TIMESTAMP WHERE token_hash = $1',
    [tokenHash]
  );
}

export async function revokeUserRefreshTokens(userId) {
  await pool.query(
    'UPDATE refresh_tokens SET revoked_at = CURRENT_TIMESTAMP WHERE user_id = $1 AND revoked_at IS NULL',
    [userId]
  );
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
     RETURNING id, name, email, phone, avatar, role, is_verified, mobile_verified, created_at, updated_at`,
    values
  );
  return rowToUser(rows[0]);
}

export async function updatePassword(userId, newPassword) {
  const hashedPassword = await bcrypt.hash(newPassword, 12);
  await pool.query(
    'UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
    [hashedPassword, userId]
  );
}

export async function setResetOtp(email, otp, expiry) {
  await pool.query(
    'UPDATE users SET reset_otp = $1, reset_otp_expiry = $2, updated_at = CURRENT_TIMESTAMP WHERE email = $3',
    [otp, expiry, email]
  );
}

export async function clearResetOtp(userId) {
  await pool.query(
    'UPDATE users SET reset_otp = NULL, reset_otp_expiry = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = $1',
    [userId]
  );
}

export async function findByResetOtp(email, otp) {
  const { rows } = await pool.query(
    'SELECT * FROM users WHERE email = $1 AND reset_otp = $2 AND reset_otp_expiry > CURRENT_TIMESTAMP',
    [email, otp]
  );
  return rows[0] || null;
}

export async function setPhoneOtp(phone, otp, expiry) {
  await pool.query(
    `UPDATE users SET phone_otp = $1, phone_otp_expiry = $2, updated_at = CURRENT_TIMESTAMP WHERE phone = $3`,
    [otp, expiry, phone]
  );
}

export async function findByPhoneOtp(phone, otp) {
  const { rows } = await pool.query(
    'SELECT * FROM users WHERE phone = $1 AND phone_otp = $2 AND phone_otp_expiry > CURRENT_TIMESTAMP',
    [phone, otp]
  );
  return rows[0] || null;
}

export async function clearPhoneOtp(userId) {
  await pool.query(
    'UPDATE users SET phone_otp = NULL, phone_otp_expiry = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = $1',
    [userId]
  );
}

export async function markPhoneVerified(userId) {
  await pool.query(
    'UPDATE users SET phone_verified = true, mobile_verified = true, is_verified = true, updated_at = CURRENT_TIMESTAMP WHERE id = $1',
    [userId]
  );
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

export async function findCustomers({ search = '', page = 1, limit = 20 } = {}) {
  const values = [];
  let idx = 1;
  let where = "WHERE u.role IN ('customer', 'user')";

  if (search) {
    where += ` AND (u.name ILIKE $${idx} OR u.email ILIKE $${idx} OR COALESCE(u.phone, '') ILIKE $${idx})`;
    values.push(`%${search}%`);
    idx++;
  }

  const countResult = await pool.query(`SELECT COUNT(*) FROM users u ${where}`, values);
  const offset = (Number(page) - 1) * Number(limit);
  const { rows } = await pool.query(
    `SELECT
       u.id, u.name, u.email, u.phone, u.avatar, u.role, u.is_verified, u.mobile_verified, u.created_at, u.updated_at,
       COUNT(o.id)::int AS total_orders,
       COALESCE(SUM(CASE WHEN o.status != 'cancelled' THEN o.total ELSE 0 END), 0)::float AS total_spent
     FROM users u
     LEFT JOIN orders o ON o.user_id = u.id
     ${where}
     GROUP BY u.id
     ORDER BY u.created_at DESC
     OFFSET $${idx++} LIMIT $${idx++}`,
    [...values, offset, Number(limit)]
  );

  return {
    customers: rows.map(row => ({
      ...rowToUser(row),
      totalOrders: row.total_orders,
      totalSpent: Number(row.total_spent || 0),
    })),
    total: parseInt(countResult.rows[0].count, 10),
  };
}
