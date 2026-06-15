import Razorpay from 'razorpay';
import * as Order from '../models/Order.js';
import * as Cart from '../models/Cart.js';
import * as Product from '../models/Product.js';
import * as DeliveryPincode from '../models/DeliveryPincode.js';
import { createShipment } from '../services/shippingPartner.js';
import crypto from 'crypto';
import pool from '../config/db.js';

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
    const { shippingAddress, paymentMethod, notes, deliveryInstructions, promoCode, discountAmount } = req.body;

    console.log(`[ORDER] createOrder started for user ${req.user.id}, paymentMethod=${paymentMethod}`);

    // Validate user
    if (!req.user || !req.user.id) {
      console.error('[ORDER] User not found in request');
      return res.status(401).json({ message: 'User not authenticated' });
    }

    // Always fetch cart from database
    const cart = await Cart.findByUser(req.user.id);
    if (!cart || !cart.items || cart.items.length === 0) {
      console.error(`[ORDER] Cart is empty for user ${req.user.id}. Cart response:`, JSON.stringify(cart));
      return res.status(400).json({ message: 'Cart is empty. Please add items to your cart before placing an order.' });
    }

    console.log(`[ORDER] Cart found: ${cart.items.length} items for user ${req.user.id}`);

    // Validate each cart item
    for (const item of cart.items) {
      if (!item.product || !item.product._id) {
        console.error(`[ORDER] Cart item missing product:`, JSON.stringify(item));
        return res.status(400).json({ message: `Cart item missing product information. Please remove and re-add the item.` });
      }
      if (!item.product.isActive) {
        console.error(`[ORDER] Product ${item.product._id} is inactive`);
        return res.status(400).json({ message: `Product "${item.product.name}" is no longer available.` });
      }
      if (item.product.stock < item.quantity) {
        console.error(`[ORDER] Insufficient stock for product ${item.product._id}: requested ${item.quantity}, available ${item.product.stock}`);
        return res.status(400).json({ message: `Insufficient stock for "${item.product.name}". Only ${item.product.stock} available.` });
      }
    }

    console.log(`[ORDER] All cart items validated successfully`);

    // Validate pincode
    if (shippingAddress?.pincode) {
      const pincodeRecord = await DeliveryPincode.checkPincode(shippingAddress.pincode);
      if (!pincodeRecord) {
        console.error(`[ORDER] Delivery not available for pincode: ${shippingAddress.pincode}`);
        return res.status(400).json({ message: 'Delivery not available to this pincode' });
      }
      console.log(`[ORDER] Pincode ${shippingAddress.pincode} is serviceable`);
    }

    // Map cart items to order items
    const items = cart.items.map(item => {
      let price = item.product.price;
      if (item.selectedWeight && item.product.weights && Array.isArray(item.product.weights) && item.product.weights.length > 0) {
        const match = item.product.weights.find(w => String(w.weight) === String(item.selectedWeight));
        if (match && match.price != null) price = parseFloat(match.price);
      }
      return {
        product: item.product.id || item.product._id,
        name: item.product.name,
        price,
        quantity: item.quantity,
        image: item.product.images?.[0] || '',
        selectedWeight: item.selectedWeight || '',
        weightLabel: item.selectedWeight || item.product.weight || '',
      };
    });

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const shippingCost = subtotal >= 500 ? 0 : 40;
    const total = Math.round((subtotal + tax + shippingCost) * 100) / 100;

    const isCod = paymentMethod === 'cod';
    console.log(`[ORDER] Order calculation: items=${items.length}, subtotal=${subtotal}, tax=${tax}, shipping=${shippingCost}, total=${total}, paymentMethod=${paymentMethod}, isCod=${isCod}`);

    // Validate total matches cart total
    const cartTotal = cart.items.reduce((sum, item) => {
      let p = item.product.price || 0;
      if (item.selectedWeight && item.product.weights && Array.isArray(item.product.weights) && item.product.weights.length > 0) {
        const match = item.product.weights.find(w => String(w.weight) === String(item.selectedWeight));
        if (match && match.price != null) p = parseFloat(match.price);
      }
      return sum + p * item.quantity;
    }, 0);
    if (Math.abs(cartTotal - subtotal) > 1) {
      console.error(`[ORDER] Total mismatch: cartTotal=${cartTotal}, computedSubtotal=${subtotal}`);
      return res.status(400).json({ message: 'Order total mismatch. Please refresh your cart and try again.' });
    }
    console.log(`[ORDER] Cart total validated: ${cartTotal}`);

    let razorpayOrder = null;
    if (!isCod) {
      const rzp = getRazorpay();
      if (!rzp) {
        console.error('[ORDER] Razorpay not configured - missing RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET');
        return res.status(400).json({ message: 'Payment gateway not configured. Please use Cash on Delivery or contact support.' });
      }
      try {
        razorpayOrder = await rzp.orders.create({
          amount: Math.round(total * 100),
          currency: 'INR',
          receipt: `receipt_${Date.now()}`,
        });
        console.log(`[ORDER] Razorpay order created: ${razorpayOrder.id} for amount ${total}`);
      } catch (rzpErr) {
        console.error('[ORDER] Razorpay API error:', rzpErr.message);
        if (rzpErr.error) console.error('[ORDER] Razorpay error details:', JSON.stringify(rzpErr.error));
        return res.status(502).json({ message: `Payment gateway error: ${rzpErr.message}. Check your RAZORPAY_KEY_SECRET in .env` });
      }
    } else {
      console.log('[ORDER] Processing COD order - skipping Razorpay order creation');
    }

    const order = await Order.create({
      user: req.user.id,
      items,
      shippingAddress,
      paymentMethod,
      paymentDetails: {
        status: isCod ? 'pending' : 'pending',
        razorpayOrderId: razorpayOrder?.id || null,
      },
      subtotal,
      tax,
      shippingCost,
      total,
      status: isCod ? 'placed' : 'pending',
      deliveryInstructions: deliveryInstructions || '',
      promoCode: promoCode || null,
      discountAmount: discountAmount || 0,
      tracking: [{
        status: 'placed',
        label: 'Order Placed',
        description: 'Your order has been placed successfully',
        timestamp: new Date(),
      }],
      notes,
    });

    console.log(`[ORDER] Order created: id=${order.id}, status=${order.status}, paymentMethod=${order.paymentMethod}, paymentStatus=${order.paymentDetails?.status}`);

    // Clear cart after successful order creation
    await Cart.clearByUser(req.user.id);
    console.log(`[ORDER] Cart cleared for user ${req.user.id}`);

    // Update stock
    for (const item of cart.items) {
      await Product.updateStock(item.product.id || item.product._id, -item.quantity);
      console.log(`[ORDER] Stock updated for product ${item.product.id}: -${item.quantity}`);
    }
    // Update weight-specific stock if product has weights and selectedWeight
    for (const item of cart.items) {
      if (item.selectedWeight && item.product.weights) {
        try {
          await pool.query(
            'UPDATE product_weights SET stock = stock - $1 WHERE product_id = $2 AND weight = $3 AND stock >= $1',
            [item.quantity, item.product.id || item.product._id, item.selectedWeight]
          );
        } catch (e) {
          console.error(`[ORDER] Failed to update weight stock for product ${item.product.id}, weight ${item.selectedWeight}:`, e.message);
        }
      }
    }

    // Create shipment
    if (order.status !== 'cancelled') {
      try {
        const shipment = await createShipment(order, shippingAddress);
        if (shipment) {
          await Order.updateCourier(order.id, {
            name: shipment.courierName,
            trackingId: shipment.trackingId,
            estimatedDelivery: shipment.estimatedDelivery,
          });
          console.log(`[ORDER] Shipment created: courier=${shipment.courierName}, trackingId=${shipment.trackingId}`);
        }
      } catch (err) {
        console.error('[ORDER] Shipping partner error:', err.message);
      }
    }

    console.log(`[ORDER] Order completed successfully: id=${order.id}, paymentMethod=${order.paymentMethod}`);

    const response = {
      order,
      ...(isCod ? {} : { razorpayOrder, razorpayKeyId: process.env.RAZORPAY_KEY_ID }),
    };
    res.status(201).json(response);
  } catch (error) {
    console.error('[ORDER] Order creation error:', error.message, error.stack);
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
      console.error('[ORDER] Payment signature verification failed', { orderId, expected: expectedSignature, received: razorpaySignature });
      await Order.updateById(orderId, {
        paymentDetails: { status: 'failed' },
      });
      return res.status(400).json({ message: 'Payment verification failed' });
    }

    console.log(`[ORDER] Payment verified successfully: ${razorpayPaymentId} for order ${orderId}`);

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
      placed: 'Order Placed',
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
