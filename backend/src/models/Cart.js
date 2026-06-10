import pool from '../config/db.js';
import { findById as findProduct } from './Product.js';

function rowToCartItem(row) {
  return {
    _id: row.id,
    id: row.id,
    product: row.product_id,
    quantity: row.quantity,
  };
}

export async function findByUser(userId) {
  const { rows } = await pool.query(
    'SELECT * FROM cart_items WHERE user_id = $1 ORDER BY created_at ASC',
    [userId]
  );

  const items = [];
  for (const row of rows) {
    const product = await findProduct(row.product_id);
    items.push({
      _id: row.id,
      id: row.id,
      product: product || { _id: row.product_id },
      quantity: row.quantity,
    });
  }

  return { items };
}

export async function upsertItem(userId, productId, quantity) {
  const existing = await pool.query(
    'SELECT * FROM cart_items WHERE user_id = $1 AND product_id = $2',
    [userId, productId]
  );

  if (existing.rows.length > 0) {
    await pool.query(
      'UPDATE cart_items SET quantity = quantity + $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2 AND product_id = $3',
      [quantity, userId, productId]
    );
  } else {
    await pool.query(
      'INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)',
      [userId, productId, quantity]
    );
  }

  return findByUser(userId);
}

export async function setItemQuantity(userId, itemId, quantity) {
  await pool.query(
    'UPDATE cart_items SET quantity = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 AND user_id = $3',
    [quantity, itemId, userId]
  );
  return findByUser(userId);
}

export async function removeItem(userId, itemId) {
  await pool.query(
    'DELETE FROM cart_items WHERE id = $1 AND user_id = $2',
    [itemId, userId]
  );
  return findByUser(userId);
}

export async function clearByUser(userId) {
  await pool.query('DELETE FROM cart_items WHERE user_id = $1', [userId]);
}

export async function mergeItems(userId, items) {
  for (const item of items) {
    const productId = item.productId || item._id || item.product;
    if (!productId) continue;

    const existing = await pool.query(
      'SELECT * FROM cart_items WHERE user_id = $1 AND product_id = $2',
      [userId, productId]
    );

    const qty = item.quantity || 1;

    if (existing.rows.length > 0) {
      await pool.query(
        'UPDATE cart_items SET quantity = quantity + $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2 AND product_id = $3',
        [qty, userId, productId]
      );
    } else {
      await pool.query(
        'INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)',
        [userId, productId, qty]
      );
    }
  }
  return findByUser(userId);
}
