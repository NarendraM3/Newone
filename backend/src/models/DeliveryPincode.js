import pool from '../config/db.js';

function rowToPincode(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    pincode: row.pincode,
    city: row.city,
    state: row.state,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function findAll({ search, isActive, page = 1, limit = 50 } = {}) {
  let sql = 'SELECT * FROM delivery_pincodes WHERE 1=1';
  const values = [];
  let idx = 1;

  if (search) {
    sql += ` AND (pincode::text ILIKE $${idx} OR city ILIKE $${idx} OR state ILIKE $${idx})`;
    values.push(`%${search}%`);
    idx++;
  }
  if (isActive !== undefined) {
    sql += ` AND is_active = $${idx++}`;
    values.push(isActive);
  }

  const countResult = await pool.query(
    `SELECT COUNT(*) FROM delivery_pincodes WHERE 1=1${values.length ? ` AND (pincode::text ILIKE $1 OR city ILIKE $1 OR state ILIKE $1)` : ''}${isActive !== undefined ? ' AND is_active = $' + (values.length + 1) : ''}`,
    isActive !== undefined ? [...values] : []
  );
  const total = parseInt(countResult.rows[0].count, 10);

  sql += ' ORDER BY created_at DESC';
  const offset = (page - 1) * limit;
  sql += ` OFFSET $${idx++} LIMIT $${idx++}`;
  values.push(offset, limit);

  const { rows } = await pool.query(sql, values);
  return {
    pincodes: rows.map(rowToPincode),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM delivery_pincodes WHERE id = $1', [id]);
  return rowToPincode(rows[0]);
}

export async function findByPincode(pincode) {
  const { rows } = await pool.query('SELECT * FROM delivery_pincodes WHERE pincode = $1', [pincode]);
  return rowToPincode(rows[0]);
}

export async function create(data) {
  const { pincode, city, state, isActive = true } = data;
  const { rows } = await pool.query(
    `INSERT INTO delivery_pincodes (pincode, city, state, is_active)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (pincode) DO UPDATE SET city = EXCLUDED.city, state = EXCLUDED.state, is_active = EXCLUDED.is_active, updated_at = CURRENT_TIMESTAMP
     RETURNING *`,
    [pincode, city, state, isActive]
  );
  return rowToPincode(rows[0]);
}

export async function bulkCreate(pincodes) {
  if (!pincodes.length) return [];
  const results = [];
  for (const data of pincodes) {
    const result = await create(data);
    results.push(result);
  }
  return results;
}

export async function updateById(id, data) {
  const fields = [];
  const values = [];
  let idx = 1;

  if (data.pincode !== undefined) {
    fields.push(`pincode = $${idx++}`);
    values.push(data.pincode);
  }
  if (data.city !== undefined) {
    fields.push(`city = $${idx++}`);
    values.push(data.city);
  }
  if (data.state !== undefined) {
    fields.push(`state = $${idx++}`);
    values.push(data.state);
  }
  if (data.isActive !== undefined) {
    fields.push(`is_active = $${idx++}`);
    values.push(data.isActive);
  }

  if (fields.length === 0) return findById(id);
  fields.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id);

  const { rows } = await pool.query(
    `UPDATE delivery_pincodes SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
    values
  );
  return rowToPincode(rows[0]);
}

export async function deleteById(id) {
  const { rows } = await pool.query('DELETE FROM delivery_pincodes WHERE id = $1 RETURNING *', [id]);
  return rowToPincode(rows[0]);
}

export async function checkPincode(pincode) {
  const { rows } = await pool.query(
    'SELECT * FROM delivery_pincodes WHERE pincode = $1 AND is_active = true',
    [pincode]
  );
  return rowToPincode(rows[0]);
}

export async function countActive() {
  const { rows } = await pool.query(
    'SELECT COUNT(*)::int as count FROM delivery_pincodes WHERE is_active = true'
  );
  return rows[0].count;
}
