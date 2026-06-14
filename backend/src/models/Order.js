import pool from '../config/db.js';

function rowToOrder(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    user: row.user_name ? {
      _id: row.user_id,
      id: row.user_id,
      name: row.user_name,
      email: row.user_email,
      phone: row.user_phone,
    } : row.user_id,
    items: [],
    shippingAddress: {
      fullName: row.shipping_name,
      phone: row.shipping_phone,
      addressLine1: row.shipping_address_line1,
      addressLine2: row.shipping_address_line2,
      city: row.shipping_city,
      state: row.shipping_state,
      pincode: row.shipping_pincode,
      landmark: row.shipping_landmark,
    },
    paymentMethod: row.payment_method,
    paymentDetails: {
      razorpayOrderId: row.razorpay_order_id,
      razorpayPaymentId: row.razorpay_payment_id,
      razorpaySignature: row.razorpay_signature,
      status: row.payment_status,
    },
    subtotal: parseFloat(row.subtotal),
    shippingCost: parseFloat(row.shipping_cost),
    tax: parseFloat(row.tax),
    total: parseFloat(row.total),
    status: row.status,
    tracking: [],
    courierDetails: {
      name: row.courier_name,
      trackingId: row.courier_tracking_id,
      estimatedDelivery: row.courier_estimated_delivery,
    },
    notes: row.notes,
    deliveryInstructions: row.delivery_instructions || '',
    promoCode: row.promo_code || null,
    discountAmount: parseFloat(row.discount_amount || 0),
    paymentDate: row.payment_date || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);
  const order = rowToOrder(rows[0]);
  if (order) {
    order.items = await getOrderItems(id);
    order.tracking = await getTracking(id);
  }
  return order;
}

async function getOrderItems(orderId) {
  const { rows } = await pool.query(`
    SELECT oi.*, p.weight as product_weight
    FROM order_items oi
    LEFT JOIN products p ON p.id = oi.product_id
    WHERE oi.order_id = $1
  `, [orderId]);
  return rows.map(r => ({
    _id: r.id,
    product: r.product_id ? { _id: r.product_id, weight: r.product_weight } : null,
    name: r.name,
    price: parseFloat(r.price),
    quantity: r.quantity,
    image: r.image,
    weight: r.product_weight || '',
    selectedWeight: r.selected_weight || r.weight_label || '',
  }));
}

async function getTracking(orderId) {
  const { rows } = await pool.query('SELECT * FROM order_tracking WHERE order_id = $1 ORDER BY created_at ASC', [orderId]);
  return rows.map(r => ({
    status: r.status,
    label: r.label,
    description: r.description,
    timestamp: r.created_at,
  }));
}

export async function find(filter = {}, page = 1, limit = 10) {
  let sql = `
    SELECT o.*, u.name as user_name, u.email as user_email, u.phone as user_phone,
      (SELECT created_at FROM order_tracking WHERE order_id = o.id AND status = 'confirmed' LIMIT 1) as payment_date
    FROM orders o
    LEFT JOIN users u ON u.id = o.user_id
    WHERE 1=1
  `;
  const conditions = [];
  const values = [];
  let idx = 1;

  if (filter.user) {
    conditions.push(`o.user_id = $${idx++}`);
    values.push(filter.user);
  }
  if (filter.status) {
    const statuses = Array.isArray(filter.status)
      ? filter.status
      : String(filter.status).split(',').map(s => s.trim()).filter(Boolean);
    if (statuses.length > 1) {
      conditions.push(`o.status = ANY($${idx++})`);
      values.push(statuses);
    } else if (statuses.length === 1) {
      conditions.push(`o.status = $${idx++}`);
      values.push(statuses[0]);
    }
  }

  if (conditions.length) {
    sql += ` AND ${conditions.join(' AND ')}`;
  }

  const countResult = await pool.query(
    `SELECT COUNT(*) FROM orders o WHERE 1=1${conditions.length ? ` AND ${conditions.join(' AND ')}` : ''}`,
    values
  );
  const total = parseInt(countResult.rows[0].count, 10);

  const skip = (page - 1) * limit;
  sql += ' ORDER BY o.created_at DESC';
  sql += ` OFFSET $${idx++} LIMIT $${idx++}`;
  values.push(skip, limit);

  const { rows } = await pool.query(sql, values);

  const orders = [];
  for (const row of rows) {
    const order = rowToOrder(row);
    if (order) {
      order.items = await getOrderItems(row.id);
      order.tracking = await getTracking(row.id);
    }
    orders.push(order);
  }

  return { orders, total };
}

export async function create(data) {
  const {
    user, items, shippingAddress, paymentMethod,
    paymentDetails, subtotal, tax, shippingCost, total,
    status, notes,
  } = data;

  const { rows: [orderRow] } = await pool.query(
    `INSERT INTO orders (user_id, payment_method, payment_status, razorpay_order_id, razorpay_payment_id, razorpay_signature, subtotal, tax, shipping_cost, total, status,
      shipping_name, shipping_phone, shipping_address_line1, shipping_address_line2, shipping_city, shipping_state, shipping_pincode, shipping_landmark, notes, delivery_instructions, promo_code, discount_amount)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23)
     RETURNING *`,
    [
      user, paymentMethod, paymentDetails?.status || 'pending', paymentDetails?.razorpayOrderId || null,
      paymentDetails?.razorpayPaymentId || null, paymentDetails?.razorpaySignature || null,
      subtotal, tax, shippingCost, total, status || 'pending',
      shippingAddress?.fullName, shippingAddress?.phone,
      shippingAddress?.addressLine1, shippingAddress?.addressLine2 || '',
      shippingAddress?.city, shippingAddress?.state, shippingAddress?.pincode, shippingAddress?.landmark || '',
      notes || null,
      data.deliveryInstructions || '',
      data.promoCode || null,
      data.discountAmount || 0,
    ]
  );

  for (const item of items) {
    await pool.query(
      'INSERT INTO order_items (order_id, product_id, name, price, quantity, image, selected_weight, weight_label) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
      [orderRow.id, item.product, item.name, item.price, item.quantity, item.image || '', item.selectedWeight || null, item.weightLabel || '']
    );
  }

  if (data.tracking && data.tracking.length > 0) {
    for (const event of data.tracking) {
      await pool.query(
        'INSERT INTO order_tracking (order_id, status, label, description) VALUES ($1, $2, $3, $4)',
        [orderRow.id, event.status, event.label, event.description]
      );
    }
  }

  return findById(orderRow.id);
}

export async function updateById(id, data) {
  const fields = [];
  const values = [];
  let idx = 1;

  const map = {
    status: 'status',
    paymentStatus: 'payment_status',
    razorpayPaymentId: 'razorpay_payment_id',
    razorpaySignature: 'razorpay_signature',
    courierName: 'courier_name',
    courierTrackingId: 'courier_tracking_id',
    courierEstimatedDelivery: 'courier_estimated_delivery',
  };

  for (const [key, value] of Object.entries(data)) {
    const col = map[key];
    if (col && value !== undefined) {
      fields.push(`${col} = $${idx++}`);
      values.push(value);
    }
  }

  // Handle nested paymentDetails
  if (data.paymentDetails) {
    if (data.paymentDetails.status !== undefined) {
      fields.push(`payment_status = $${idx++}`);
      values.push(data.paymentDetails.status);
    }
    if (data.paymentDetails.razorpayPaymentId !== undefined) {
      fields.push(`razorpay_payment_id = $${idx++}`);
      values.push(data.paymentDetails.razorpayPaymentId);
    }
    if (data.paymentDetails.razorpaySignature !== undefined) {
      fields.push(`razorpay_signature = $${idx++}`);
      values.push(data.paymentDetails.razorpaySignature);
    }
  }

  if (fields.length === 0) return findById(id);

  fields.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id);

  const { rows } = await pool.query(
    `UPDATE orders SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
    values
  );
  return rowToOrder(rows[0]);
}

export async function addTrackingEvent(orderId, event) {
  await pool.query(
    'INSERT INTO order_tracking (order_id, status, label, description) VALUES ($1, $2, $3, $4)',
    [orderId, event.status, event.label, event.description || '']
  );
}

export async function updateCourier(orderId, courierDetails) {
  await pool.query(
    'UPDATE orders SET courier_name = $1, courier_tracking_id = $2, courier_estimated_delivery = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4',
    [courierDetails.name, courierDetails.trackingId, courierDetails.estimatedDelivery || null, orderId]
  );
}
