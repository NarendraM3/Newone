import pool from '../config/db.js';

function rowToAddress(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    user: row.user_id,
    fullName: row.full_name,
    phone: row.phone,
    mobileNumber: row.phone,
    houseNo: row.address_line1,
    addressLine1: row.address_line1,
    apartment: row.address_line2,
    addressLine2: row.address_line2,
    street: row.street,
    area: row.area,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    landmark: row.landmark,
    isDefault: row.is_default,
    label: row.label,
    location: {
      type: 'Point',
      coordinates: [parseFloat(row.longitude || 0), parseFloat(row.latitude || 0)],
    },
    placeId: row.place_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    latitude: parseFloat(row.latitude || 0),
    longitude: parseFloat(row.longitude || 0),
  };
}

export async function findByUser(userId, sort = {}) {
  let orderBy = 'ORDER BY is_default DESC, created_at DESC';
  if (sort.createdAt === 1) orderBy = 'ORDER BY is_default DESC, created_at ASC';

  const { rows } = await pool.query(
    `SELECT * FROM addresses WHERE user_id = $1 ${orderBy}`,
    [userId]
  );
  return rows.map(rowToAddress);
}

export async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM addresses WHERE id = $1', [id]);
  return rowToAddress(rows[0]);
}

export async function create(data) {
  const {
    user,
    fullName,
    phone,
    mobileNumber,
    houseNo,
    addressLine1,
    apartment,
    addressLine2,
    street,
    area,
    city,
    state,
    pincode,
    landmark,
    isDefault,
    label,
    latitude,
    longitude,
    placeId,
  } = data;
  const line1 = houseNo || addressLine1;
  const line2 = apartment || addressLine2 || '';
  const contactPhone = String(phone || mobileNumber || '').replace(/\D/g, '').slice(-10);

  if (isDefault) {
    await pool.query('UPDATE addresses SET is_default = false WHERE user_id = $1', [user]);
  }

  const { rows } = await pool.query(
    `INSERT INTO addresses (user_id, full_name, phone, address_line1, address_line2, street, area, city, state, pincode, landmark, is_default, label, latitude, longitude, place_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
     RETURNING *`,
    [user, fullName, contactPhone, line1, line2, street || '', area || '', city, state, pincode, landmark || '', isDefault || false, label || 'home', latitude || 0, longitude || 0, placeId || '']
  );
  return rowToAddress(rows[0]);
}

export async function updateById(id, userId, data) {
  if (data.isDefault) {
    await pool.query('UPDATE addresses SET is_default = false WHERE user_id = $1 AND id != $2', [userId, id]);
  }

  const fields = [];
  const values = [];
  let idx = 1;

  const map = {
    fullName: 'full_name', phone: 'phone', mobileNumber: 'phone',
    houseNo: 'address_line1', addressLine1: 'address_line1',
    apartment: 'address_line2', addressLine2: 'address_line2',
    street: 'street', area: 'area', city: 'city', state: 'state',
    pincode: 'pincode', landmark: 'landmark', isDefault: 'is_default',
    label: 'label', latitude: 'latitude', longitude: 'longitude', placeId: 'place_id',
  };

  for (const [key, value] of Object.entries(data)) {
    const col = map[key];
    if (col && value !== undefined) {
      fields.push(`${col} = $${idx++}`);
      values.push(value);
    }
  }

  if (fields.length === 0) return findById(id);

  fields.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id);
  values.push(userId);

  const { rows } = await pool.query(
    `UPDATE addresses SET ${fields.join(', ')} WHERE id = $${idx} AND user_id = $${idx + 1} RETURNING *`,
    values
  );
  return rowToAddress(rows[0]);
}

export async function deleteById(id, userId) {
  const { rows } = await pool.query(
    'DELETE FROM addresses WHERE id = $1 AND user_id = $2 RETURNING *',
    [id, userId]
  );
  return rowToAddress(rows[0]);
}

export async function setDefault(id, userId) {
  await pool.query('UPDATE addresses SET is_default = false WHERE user_id = $1', [userId]);
  const { rows } = await pool.query(
    'UPDATE addresses SET is_default = true, updated_at = CURRENT_TIMESTAMP WHERE id = $1 AND user_id = $2 RETURNING *',
    [id, userId]
  );
  return rowToAddress(rows[0]);
}

export async function clearDefaultForOthers(userId, excludeId) {
  if (!excludeId) {
    await pool.query('UPDATE addresses SET is_default = false WHERE user_id = $1', [userId]);
    return;
  }
  await pool.query(
    'UPDATE addresses SET is_default = false WHERE user_id = $1 AND id != $2',
    [userId, excludeId]
  );
}
