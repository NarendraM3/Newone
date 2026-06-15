import pool from '../config/db.js';
import { findById as findProduct } from './Product.js';

function rowToCartItem(row) {
  return {
    _id: row.id,
    id: row.id,
    product: row.product_id,
    quantity: row.quantity,
    selectedWeight: row.selected_weight || '',
  };
}

function getWeightPrice(product, selectedWeight) {
  if (selectedWeight && product.weights && Array.isArray(product.weights) && product.weights.length > 0) {
    const match = product.weights.find(w => String(w.weight) === String(selectedWeight));
    if (match && match.price != null) return parseFloat(match.price);
  }
  return product.price;
}

export async function findByUser(userId) {
  const { rows } = await pool.query(
    'SELECT * FROM cart_items WHERE user_id = $1 ORDER BY created_at ASC',
    [userId]
  );

  const items = [];
  for (const row of rows) {
    const product = await findProduct(row.product_id);
    if (!product || !product.isActive) {
      await pool.query('DELETE FROM cart_items WHERE id = $1', [row.id]);
      continue;
    }
    const productData = product || { _id: row.product_id, price: 0, weights: [] };
    items.push({
      _id: row.id,
      id: row.id,
      product: productData,
      quantity: row.quantity,
      selectedWeight: row.selected_weight || '',
      weightPrice: getWeightPrice(productData, row.selected_weight || ''),
    });
  }

  return { items };
}

export async function upsertItem(userId, productId, quantity, selectedWeight) {
  const weight = selectedWeight || '';
  const existing = await pool.query(
    'SELECT * FROM cart_items WHERE user_id = $1 AND product_id = $2 AND COALESCE(selected_weight, \'\') = $3',
    [userId, productId, weight]
  );

  if (existing.rows.length > 0) {
    await pool.query(
      'UPDATE cart_items SET quantity = quantity + $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [quantity, existing.rows[0].id]
    );
  } else {
    await pool.query(
      'INSERT INTO cart_items (user_id, product_id, quantity, selected_weight) VALUES ($1, $2, $3, $4)',
      [userId, productId, quantity, weight || null]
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
  await pool.query('DELETE FROM cart_items WHERE user_id = $1', [userId]);

  let merged = 0;
  for (const item of items) {
    const productId = item.productId || item._id || item.product;
    if (!productId) continue;

    // Validate product exists before inserting
    const product = await findProduct(productId);
    if (!product || !product.isActive) continue;

    const qty = item.quantity || 1;
    const weight = item.selectedWeight || '';
    try {
      await pool.query(
        `INSERT INTO cart_items (user_id, product_id, quantity, selected_weight)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, product_id, COALESCE(selected_weight, ''))
         DO UPDATE SET quantity = EXCLUDED.quantity, updated_at = CURRENT_TIMESTAMP`,
        [userId, productId, qty, weight || null]
      );
      merged++;
    } catch {
      // Skip invalid items silently
    }
  }
  const cart = await findByUser(userId);
  return { merged, cart };
}
