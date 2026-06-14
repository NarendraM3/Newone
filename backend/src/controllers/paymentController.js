import Razorpay from 'razorpay';
import crypto from 'crypto';
import * as Order from '../models/Order.js';
import * as Cart from '../models/Cart.js';
import * as Product from '../models/Product.js';
import * as DeliveryPincode from '../models/DeliveryPincode.js';
import { createShipment } from '../services/shippingPartner.js';
import pool from '../config/db.js';

export async function validatePromoCode(req, res, next) {
  try {
    const { code, subtotal } = req.body;
    if (!code) {
      return res.status(400).json({ message: 'Promo code is required' });
    }

    const { rows } = await pool.query(
      `SELECT * FROM promo_codes WHERE code = $1 AND is_active = true AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)`,
      [code.toUpperCase()]
    );

    if (rows.length === 0) {
      return res.status(400).json({ message: 'Invalid or expired promo code' });
    }

    const promo = rows[0];

    if (promo.usage_limit > 0 && promo.used_count >= promo.usage_limit) {
      return res.status(400).json({ message: 'Promo code usage limit exhausted' });
    }

    const orderAmount = Number(subtotal) || 0;
    if (orderAmount < Number(promo.min_order_amount)) {
      return res.status(400).json({
        message: `Minimum order amount of ₹${Number(promo.min_order_amount)} required for this code`,
      });
    }

    let discount = 0;
    if (promo.discount_type === 'percentage') {
      discount = Math.round((orderAmount * Number(promo.discount_value)) / 100);
      if (promo.max_discount_amount) {
        discount = Math.min(discount, Number(promo.max_discount_amount));
      }
    } else {
      discount = Number(promo.discount_value);
    }

    res.json({
      valid: true,
      code: promo.code,
      discountType: promo.discount_type,
      discountValue: Number(promo.discount_value),
      discount,
      message: `Promo code applied! You save ₹${discount}`,
    });
  } catch (error) {
    next(error);
  }
}

function getRazorpay() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return null;
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

export async function getPaymentConfig(req, res, next) {
  try {
    res.json({
      razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
    });
  } catch (error) {
    next(error);
  }
}

export async function createRazorpayOrder(req, res, next) {
  try {
    const rzp = getRazorpay();
    if (!rzp) {
      return res.status(400).json({ message: 'Razorpay not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env' });
    }

    const { promoCode, discountAmount: reqDiscount, items: bodyItems } = req.body;
    const discountAmount = Number(reqDiscount || 0);

    let cart;
    if (bodyItems && bodyItems.length > 0) {
      cart = { items: bodyItems };
    } else {
      cart = await Cart.findByUser(req.user.id);
    }
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const subtotal = cart.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const taxableAmount = Math.max(0, subtotal - discountAmount);
    const tax = Math.round(taxableAmount * 0.08 * 100) / 100;
    const shippingCost = subtotal >= 500 ? 0 : 40;
    const total = Math.max(0, Math.round((subtotal - discountAmount + tax + shippingCost) * 100) / 100);

    const razorpayOrder = await rzp.orders.create({
      amount: Math.round(total * 100),
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    });

    await pool.query(
      `INSERT INTO payment_attempts (user_id, razorpay_order_id, status, amount)
       VALUES ($1, $2, $3, $4)`,
      [req.user.id, razorpayOrder.id, 'created', total]
    );

    res.json({
      orderId: razorpayOrder.id,
      id: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key: process.env.RAZORPAY_KEY_ID,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID,
      discountAmount,
    });
  } catch (error) {
    console.error('Razorpay order creation failed:', error.message);
    if (error.statusCode) console.error('Razorpay status:', error.statusCode);
    if (error.error) console.error('Razorpay error:', JSON.stringify(error.error));
    next(error);
  }
}

export async function recordPaymentStatus(req, res, next) {
  try {
    const { razorpayOrderId, razorpayPaymentId, status, amount, reason } = req.body;
    if (!razorpayOrderId || !['failed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid payment status payload' });
    }

    await pool.query(
      `INSERT INTO payment_attempts (user_id, razorpay_order_id, razorpay_payment_id, status, amount, reason)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, razorpayOrderId, razorpayPaymentId || null, status, Number(amount || 0), reason || '']
    );

    await pool.query(
      `UPDATE orders
       SET payment_status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $2 AND razorpay_order_id = $3 AND payment_status = 'pending'`,
      [status === 'failed' ? 'failed' : 'pending', req.user.id, razorpayOrderId]
    );

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}

export async function verifyAndCreateOrder(req, res, next) {
  try {
    const {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      shippingAddress,
      paymentMethod,
      notes,
      deliveryInstructions,
      promoCode,
      discountAmount,
      items: bodyItems,
    } = req.body;
    const verifiedOrderId = razorpayOrderId || razorpay_order_id;
    const verifiedPaymentId = razorpayPaymentId || razorpay_payment_id;
    const verifiedSignature = razorpaySignature || razorpay_signature;

    if (!process.env.RAZORPAY_KEY_SECRET) {
      return res.status(400).json({ message: 'Razorpay not configured. Set RAZORPAY_KEY_SECRET in .env' });
    }

    if (!verifiedOrderId || !verifiedPaymentId || !verifiedSignature) {
      return res.status(400).json({ message: 'Missing Razorpay payment details' });
    }

    const body = verifiedOrderId + '|' + verifiedPaymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== verifiedSignature) {
      console.error('Payment signature mismatch', { expected: expectedSignature, received: verifiedSignature });
      return res.status(400).json({ message: 'Payment verification failed' });
    }

    console.log(`Payment verified: ${verifiedPaymentId} for order ${verifiedOrderId}`);

    let cart;
    if (bodyItems && bodyItems.length > 0) {
      cart = { items: bodyItems };
    } else {
      cart = await Cart.findByUser(req.user.id);
    }
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    if (shippingAddress?.pincode) {
      const pincodeRecord = await DeliveryPincode.checkPincode(shippingAddress.pincode);
      if (!pincodeRecord) {
        return res.status(400).json({ message: 'Delivery not available to this pincode' });
      }
    }

    const items = cart.items.map(item => ({
      product: item.product.id || item.product._id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
      image: item.product.images?.[0] || '',
    }));

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discountVal = Number(discountAmount || 0);
    const taxableAmount = Math.max(0, subtotal - discountVal);
    const tax = Math.round(taxableAmount * 0.08 * 100) / 100;
    const shippingCost = subtotal >= 500 ? 0 : 40;
    const total = Math.max(0, Math.round((subtotal - discountVal + tax + shippingCost) * 100) / 100);

    console.log(`Creating order for user ${req.user.id}: subtotal=${subtotal}, discount=${discountVal}, tax=${tax}, shipping=${shippingCost}, total=${total}`);

    const actualMethod = paymentMethod || 'razorpay';
    const order = await Order.create({
      user: req.user.id,
      items,
      shippingAddress,
      paymentMethod: actualMethod,
      paymentDetails: {
        status: 'paid',
        razorpayOrderId: verifiedOrderId,
        razorpayPaymentId: verifiedPaymentId,
        razorpaySignature: verifiedSignature,
      },
      subtotal,
      tax,
      shippingCost,
      total,
      status: 'confirmed',
      deliveryInstructions: deliveryInstructions || '',
      promoCode: promoCode || null,
      discountAmount: discountVal,
      tracking: [{
        status: 'placed',
        label: 'Order Placed',
        description: 'Your order has been placed successfully',
        timestamp: new Date(),
      }],
      notes,
    });

    console.log(`Order created: ${order.id}`);

    await Order.addTrackingEvent(order.id, {
      status: 'confirmed',
      label: 'Order Confirmed',
      description: 'Payment received, order confirmed',
    });

    await Cart.clearByUser(req.user.id);

    for (const item of cart.items) {
      await Product.updateStock(item.product.id || item.product._id, -item.quantity);
    }

    try {
      const shipment = await createShipment(order, shippingAddress);
      if (shipment) {
        await Order.updateCourier(order.id, {
          name: shipment.courierName,
          trackingId: shipment.trackingId,
          estimatedDelivery: shipment.estimatedDelivery,
        });
      }
    } catch (err) {
      console.error('Shipping partner error:', err.message);
    }

    res.status(201).json({ order });
  } catch (error) {
    console.error('Order creation failed:', error.message);
    if (error.stack) console.error('Stack:', error.stack);
    next(error);
  }
}
