import Razorpay from 'razorpay';
import crypto from 'crypto';
import * as Order from '../models/Order.js';
import * as Cart from '../models/Cart.js';
import * as Product from '../models/Product.js';
import { createShipment } from '../services/shippingPartner.js';

function getRazorpay() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return null;
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

export async function createRazorpayOrder(req, res, next) {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid amount' });
    }

    const rzp = getRazorpay();
    if (!rzp) {
      return res.status(400).json({ message: 'Razorpay not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env' });
    }

    const razorpayOrder = await rzp.orders.create({
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    });

    console.log(`Razorpay order created: ${razorpayOrder.id} for ₹${(razorpayOrder.amount / 100).toFixed(2)}`);

    res.json({
      id: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error('Razorpay order creation failed:', error.message);
    if (error.statusCode) console.error('Razorpay status:', error.statusCode);
    if (error.error) console.error('Razorpay error:', JSON.stringify(error.error));
    next(error);
  }
}

export async function verifyAndCreateOrder(req, res, next) {
  try {
    const {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      shippingAddress,
      notes,
    } = req.body;

    if (!process.env.RAZORPAY_KEY_SECRET) {
      return res.status(400).json({ message: 'Razorpay not configured. Set RAZORPAY_KEY_SECRET in .env' });
    }

    const body = razorpayOrderId + '|' + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      console.error('Payment signature mismatch', { expected: expectedSignature, received: razorpaySignature });
      return res.status(400).json({ message: 'Payment verification failed' });
    }

    console.log(`Payment verified: ${razorpayPaymentId} for order ${razorpayOrderId}`);

    const cart = await Cart.findByUser(req.user.id);
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const items = cart.items.map(item => ({
      product: item.product.id || item.product._id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
      image: item.product.images?.[0] || '',
    }));

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = Math.round(subtotal * 0.05 * 100) / 100;
    const shippingCost = subtotal >= 999 ? 0 : 79;
    const total = Math.round((subtotal + tax + shippingCost) * 100) / 100;

    console.log(`Creating order for user ${req.user.id}: subtotal=${subtotal}, tax=${tax}, shipping=${shippingCost}, total=${total}`);

    const order = await Order.create({
      user: req.user.id,
      items,
      shippingAddress,
      paymentMethod: 'razorpay',
      paymentDetails: {
        status: 'paid',
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
      },
      subtotal,
      tax,
      shippingCost,
      total,
      status: 'confirmed',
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
