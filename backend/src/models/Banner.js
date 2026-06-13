import pool from '../config/db.js';

function rowToBanner(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    description: row.description,
    buttonText: row.button_text,
    buttonLink: row.button_link,
    image: row.image,
    isActive: row.is_active,
    displayOrder: row.display_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function findAll(filter = {}, sort = {}) {
  let sql = 'SELECT * FROM banners WHERE 1=1';
  const values = [];
  let idx = 1;

  if (filter.isActive !== undefined) {
    sql += ` AND is_active = $${idx++}`;
    values.push(filter.isActive);
  }

  let orderBy = 'ORDER BY display_order ASC, id ASC';
  if (sort.displayOrder) orderBy = sort.displayOrder === -1 ? 'ORDER BY display_order DESC' : 'ORDER BY display_order ASC';

  const { rows } = await pool.query(`${sql} ${orderBy}`, values);
  return rows.map(rowToBanner);
}

export async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM banners WHERE id = $1', [id]);
  return rowToBanner(rows[0]);
}

export async function create(data) {
  const { title, subtitle, description, buttonText, buttonLink, image, displayOrder } = data;
  const { rows } = await pool.query(
    `INSERT INTO banners (title, subtitle, description, button_text, button_link, image, display_order)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [title || '', subtitle || '', description || '', buttonText || 'Shop Now', buttonLink || '/search', image || '', displayOrder ?? 0]
  );
  return rowToBanner(rows[0]);
}

export async function updateById(id, data) {
  const fields = [];
  const values = [];
  let idx = 1;

  const map = {
    title: 'title',
    subtitle: 'subtitle',
    description: 'description',
    buttonText: 'button_text',
    buttonLink: 'button_link',
    image: 'image',
    isActive: 'is_active',
    displayOrder: 'display_order',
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

  const { rows } = await pool.query(
    `UPDATE banners SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
    values
  );
  return rowToBanner(rows[0]);
}

export async function deleteById(id) {
  const { rows } = await pool.query('DELETE FROM banners WHERE id = $1 RETURNING *', [id]);
  return rowToBanner(rows[0]);
}
