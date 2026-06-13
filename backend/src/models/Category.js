import pool from '../config/db.js';

function rowToCategory(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    icon: row.icon,
    image: row.image,
    isActive: row.is_active,
    displayOrder: row.display_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function find(filter = {}) {
  let sql = 'SELECT * FROM categories WHERE 1=1';
  const values = [];
  let idx = 1;

  if (filter.isActive !== undefined) {
    sql += ` AND is_active = $${idx++}`;
    values.push(filter.isActive);
  }

  return { sql, values };
}

export async function findAll(filter = {}, sort = {}) {
  const { sql: whereSql, values } = await find(filter);
  let orderBy = 'ORDER BY display_order ASC, name ASC';
  if (sort.name) orderBy = sort.name === -1 ? 'ORDER BY name DESC' : 'ORDER BY name ASC';
  if (sort.displayOrder) orderBy = sort.displayOrder === -1 ? 'ORDER BY display_order DESC' : 'ORDER BY display_order ASC';

  const { rows } = await pool.query(`${whereSql} ${orderBy}`, values);
  return rows.map(rowToCategory);
}

export async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM categories WHERE id = $1', [id]);
  return rowToCategory(rows[0]);
}

export async function create(data) {
  const { name, icon, image, displayOrder } = data;
  const { rows } = await pool.query(
    'INSERT INTO categories (name, icon, image, display_order) VALUES ($1, $2, $3, $4) RETURNING *',
    [name, icon || '', image || '', displayOrder ?? 0]
  );
  return rowToCategory(rows[0]);
}

export async function updateById(id, data) {
  const fields = [];
  const values = [];
  let idx = 1;

  const map = { name: 'name', icon: 'icon', image: 'image', isActive: 'is_active', displayOrder: 'display_order' };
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

  const { rows } = await pool.query(
    `UPDATE categories SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
    values
  );
  return rowToCategory(rows[0]);
}

export async function deleteById(id) {
  const { rows } = await pool.query('DELETE FROM categories WHERE id = $1 RETURNING *', [id]);
  return rowToCategory(rows[0]);
}

export async function countDocuments() {
  const { rows } = await pool.query('SELECT COUNT(*) FROM categories');
  return parseInt(rows[0].count, 10);
}
