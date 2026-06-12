import bcrypt from 'bcryptjs';
import pool from '../config/db.js';

export function rowToAdmin(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    email: row.email,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function findById(id) {
  const { rows } = await pool.query(
    'SELECT id, name, email, is_active, created_at, updated_at FROM admin_users WHERE id = $1 AND is_active = true',
    [id]
  );
  return rowToAdmin(rows[0]);
}

export async function findByEmail(email) {
  const { rows } = await pool.query(
    'SELECT * FROM admin_users WHERE LOWER(email) = LOWER($1) AND is_active = true LIMIT 1',
    [email]
  );
  return rows[0] || null;
}

export async function countAdmins() {
  const { rows } = await pool.query('SELECT COUNT(*) FROM admin_users WHERE is_active = true');
  return parseInt(rows[0].count, 10);
}

export async function create(data) {
  const hashedPassword = await bcrypt.hash(data.password, 12);
  const { rows } = await pool.query(
    `INSERT INTO admin_users (name, email, password)
     VALUES ($1, LOWER($2), $3)
     RETURNING id, name, email, is_active, created_at, updated_at`,
    [data.name, data.email, hashedPassword]
  );
  return rowToAdmin(rows[0]);
}
