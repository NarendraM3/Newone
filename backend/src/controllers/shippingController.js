import * as DeliveryPincode from '../models/DeliveryPincode.js';

export async function checkPincode(req, res, next) {
  try {
    const { pincode } = req.params;

    if (!/^\d{6}$/.test(pincode)) {
      return res.status(400).json({ message: 'Invalid pincode format' });
    }

    const record = await DeliveryPincode.checkPincode(pincode);

    if (record) {
      res.json({
        pincode: record.pincode,
        serviceable: true,
        estimatedDays: Math.floor(Math.random() * 4) + 2,
        message: 'Delivery available',
      });
    } else {
      res.json({
        pincode,
        serviceable: false,
        estimatedDays: null,
        message: 'Sorry, we do not deliver to this pincode yet',
      });
    }
  } catch (error) {
    next(error);
  }
}

export async function calculateShipping(req, res, next) {
  try {
    const { pincode, subtotal } = req.body;

    if (subtotal >= 500) {
      return res.json({ cost: 0, method: 'Free Delivery', estimatedDays: '3-5 business days' });
    }

    res.json({
      cost: 40,
      method: 'Standard Delivery',
      estimatedDays: '3-5 business days',
    });
  } catch (error) {
    next(error);
  }
}
