import Razorpay from 'razorpay';
import * as Order from '../models/Order.js';
import * as Cart from '../models/Cart.js';
import * as Product from '../models/Product.js';
import { createShipment } from '../services/shippingPartner.js';
import crypto from 'crypto';

function getRazorpay() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return null;
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

export async function createOrder(req, res, next) {
  try {
    const { shippingAddress, paymentMethod, notes } = req.body;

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

    console.log(`Order request: user=${req.user.id}, items=${items.length}, subtotal=${subtotal}, tax=${tax}, shipping=${shippingCost}, total=${total}`);

    let razorpayOrder = null;
    if (paymentMethod === 'razorpay') {
      const rzp = getRazorpay();
      if (!rzp) {
        console.error('Razorpay not configured - missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET');
        return res.status(400).json({ message: 'Payment gateway not configured. Please use Cash on Delivery or contact support.' });
      }
      try {
        razorpayOrder = await rzp.orders.create({
          amount: Math.round(total * 100),
          currency: 'INR',
          receipt: `receipt_${Date.now()}`,
        });
        console.log(`Razorpay order created: ${razorpayOrder.id}`);
      } catch (rzpErr) {
        console.error('Razorpay API error:', rzpErr.message);
        if (rzpErr.error) console.error('Razorpay error details:', JSON.stringify(rzpErr.error));
        return res.status(502).json({ message: `Payment gateway error: ${rzpErr.message}. Check your RAZORPAY_KEY_SECRET in .env` });
      }
    }

    const order = await Order.create({
      user: req.user.id,
      items,
      shippingAddress,
      paymentMethod,
      paymentDetails: {
        status: paymentMethod === 'cod' ? 'pending' : 'pending',
        razorpayOrderId: razorpayOrder?.id,
      },
      subtotal,
      tax,
      shippingCost,
      total,
      status: paymentMethod === 'cod' ? 'confirmed' : 'pending',
      tracking: [{
        status: 'placed',
        label: 'Order Placed',
        description: 'Your order has been placed successfully',
        timestamp: new Date(),
      }],
      notes,
    });

    await Cart.clearByUser(req.user.id);

    for (const item of cart.items) {
      await Product.updateStock(item.product.id || item.product._id, -item.quantity);
    }

    if (order.status !== 'cancelled') {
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
    }

    res.status(201).json({
      order,
      razorpayOrder,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyPayment(req, res, next) {
  try {
    const { orderId, razorpayPaymentId, razorpaySignature } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const body = order.paymentDetails.razorpayOrderId + '|' + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      console.error('Payment signature verification failed', { orderId, expected: expectedSignature, received: razorpaySignature });
      await Order.updateById(orderId, {
        paymentDetails: { status: 'failed' },
      });
      return res.status(400).json({ message: 'Payment verification failed' });
    }

    console.log(`Payment verified successfully: ${razorpayPaymentId} for order ${orderId}`);

    await Order.updateById(orderId, {
      paymentDetails: {
        status: 'paid',
        razorpayPaymentId,
        razorpaySignature,
      },
      status: 'confirmed',
    });

    await Order.addTrackingEvent(orderId, {
      status: 'confirmed',
      label: 'Order Confirmed',
      description: 'Payment received, order confirmed',
    });

    const updatedOrder = await Order.findById(orderId);
    res.json({ message: 'Payment verified', order: updatedOrder });
  } catch (error) {
    next(error);
  }
}

export async function getUserOrders(req, res, next) {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const { status } = req.query;

    const filter = { user: req.user.id };
    if (status) filter.status = status;

    const result = await Order.find(filter, page, limit);

    res.json({
      orders: result.orders,
      pagination: {
        page,
        limit,
        total: result.total,
        pages: Math.ceil(result.total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getOrderById(req, res, next) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    if (order.user != req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    res.json(order);
  } catch (error) {
    next(error);
  }
}

export async function getAllOrders(req, res, next) {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const { status } = req.query;

    const filter = {};
    if (status) filter.status = status;

    const result = await Order.find(filter, page, limit);
    res.json({
      orders: result.orders,
      pagination: {
        page,
        limit,
        total: result.total,
        pages: Math.ceil(result.total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const { status, description } = req.body;

    const statusLabels = {
      confirmed: 'Order Confirmed',
      processing: 'Processing',
      packed: 'Packed',
      shipped: 'Shipped',
      out_for_delivery: 'Out for Delivery',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    };

    const order = await Order.updateById(req.params.id, { status });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    await Order.addTrackingEvent(req.params.id, {
      status,
      label: statusLabels[status] || status,
      description: description || `Order status updated to ${statusLabels[status] || status}`,
    });

    const updatedOrder = await Order.findById(req.params.id);
    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
}
