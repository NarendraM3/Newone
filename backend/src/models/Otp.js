import pool from '../config/db.js';

export async function createMobileOtp(mobileNumber, otp, expiresAt) {
  await pool.query(
    `UPDATE otps
     SET verified = false
     WHERE mobile_number = $1 AND verified = false`,
    [mobileNumber]
  );

  const { rows } = await pool.query(
    `INSERT INTO otps (mobile_number, otp, expires_at, attempts)
     VALUES ($1, $2, $3, 0)
     RETURNING *`,
    [mobileNumber, otp, expiresAt]
  );
  return rows[0];
}

export async function createEmailOtp(email, otp, expiresAt) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  await pool.query(
    `UPDATE otps
     SET verified = false
     WHERE LOWER(email) = LOWER($1) AND verified = false`,
    [normalizedEmail]
  );

  const { rows } = await pool.query(
    `INSERT INTO otps (email, otp, expires_at, attempts)
     VALUES (LOWER($1), $2, $3, 0)
     RETURNING *`,
    [normalizedEmail, otp, expiresAt]
  );
  return rows[0];
}

export async function findLatestPending(mobileNumber) {
  const { rows } = await pool.query(
    `SELECT *
     FROM otps
     WHERE mobile_number = $1
       AND verified = false
       AND expires_at > CURRENT_TIMESTAMP
     ORDER BY created_at DESC
     LIMIT 1`,
    [mobileNumber]
  );
  return rows[0] || null;
}

export async function findLatestPendingEmail(email) {
  const { rows } = await pool.query(
    `SELECT *
     FROM otps
     WHERE LOWER(email) = LOWER($1)
       AND verified = false
       AND expires_at > CURRENT_TIMESTAMP
     ORDER BY created_at DESC
     LIMIT 1`,
    [String(email || '').trim().toLowerCase()]
  );
  return rows[0] || null;
}

export async function incrementAttempts(id) {
  const { rows } = await pool.query(
    `UPDATE otps
     SET attempts = attempts + 1
     WHERE id = $1
     RETURNING *`,
    [id]
  );
  return rows[0] || null;
}

export async function markVerified(id) {
  const { rows } = await pool.query(
    `UPDATE otps
     SET verified = true
     WHERE id = $1
     RETURNING *`,
    [id]
  );
  return rows[0] || null;
}

export async function hasVerifiedMobile(mobileNumber) {
  const { rows } = await pool.query(
    `SELECT id
     FROM otps
     WHERE mobile_number = $1
       AND verified = true
       AND expires_at > CURRENT_TIMESTAMP
     ORDER BY created_at DESC
     LIMIT 1`,
    [mobileNumber]
  );
  return Boolean(rows[0]);
}

export async function hasVerifiedEmail(email) {
  const { rows } = await pool.query(
    `SELECT id
     FROM otps
     WHERE LOWER(email) = LOWER($1)
       AND verified = true
       AND expires_at > CURRENT_TIMESTAMP
     ORDER BY created_at DESC
     LIMIT 1`,
    [String(email || '').trim().toLowerCase()]
  );
  return Boolean(rows[0]);
}

export async function countRecentRequests(mobileNumber, since) {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS count
     FROM otps
     WHERE mobile_number = $1 AND created_at > $2`,
    [mobileNumber, since]
  );
  return rows[0]?.count || 0;
}

export async function countRecentEmailRequests(email, since) {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS count
     FROM otps
     WHERE LOWER(email) = LOWER($1) AND created_at > $2`,
    [String(email || '').trim().toLowerCase(), since]
  );
  return rows[0]?.count || 0;
}
