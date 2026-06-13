import * as DeliveryPincode from '../models/DeliveryPincode.js';

export async function getPincodes(req, res, next) {
  try {
    const { search, isActive, page = 1, limit = 50 } = req.query;
    const activeFilter = isActive === 'true' ? true : isActive === 'false' ? false : undefined;
    const result = await DeliveryPincode.findAll({
      search,
      isActive: activeFilter,
      page: Number(page),
      limit: Math.min(Number(limit), 200),
    });
    const activeCount = await DeliveryPincode.countActive();
    res.json({ ...result, activeCount });
  } catch (error) {
    next(error);
  }
}

export async function getPincode(req, res, next) {
  try {
    const pincode = await DeliveryPincode.findById(req.params.id);
    if (!pincode) return res.status(404).json({ message: 'Pincode not found' });
    res.json(pincode);
  } catch (error) {
    next(error);
  }
}

export async function createPincode(req, res, next) {
  try {
    const { pincode, city, state, isActive } = req.body;
    if (!pincode || !city || !state) {
      return res.status(400).json({ message: 'pincode, city, and state are required' });
    }
    if (!/^\d{6}$/.test(pincode)) {
      return res.status(400).json({ message: 'Invalid pincode format. Must be 6 digits.' });
    }
    const created = await DeliveryPincode.create({ pincode, city, state, isActive });
    res.status(201).json(created);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Pincode already exists' });
    }
    next(error);
  }
}

export async function bulkCreatePincodes(req, res, next) {
  try {
    const { pincodes } = req.body;
    if (!Array.isArray(pincodes) || pincodes.length === 0) {
      return res.status(400).json({ message: 'pincodes array is required' });
    }
    const valid = pincodes.filter(p => p.pincode && /^\d{6}$/.test(p.pincode) && p.city && p.state);
    const invalid = pincodes.length - valid.length;
    const results = await DeliveryPincode.bulkCreate(valid);
    const activeCount = await DeliveryPincode.countActive();
    res.status(201).json({
      imported: results.length,
      skipped: invalid,
      pincodes: results,
      activeCount,
    });
  } catch (error) {
    next(error);
  }
}

export async function updatePincode(req, res, next) {
  try {
    const existing = await DeliveryPincode.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Pincode not found' });
    const { pincode, city, state, isActive } = req.body;
    if (pincode && !/^\d{6}$/.test(pincode)) {
      return res.status(400).json({ message: 'Invalid pincode format. Must be 6 digits.' });
    }
    const updated = await DeliveryPincode.updateById(req.params.id, { pincode, city, state, isActive });
    res.json(updated);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Pincode already exists' });
    }
    next(error);
  }
}

export async function deletePincode(req, res, next) {
  try {
    const deleted = await DeliveryPincode.deleteById(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Pincode not found' });
    res.json({ message: 'Pincode deleted', pincode: deleted });
  } catch (error) {
    next(error);
  }
}

export async function togglePincodeStatus(req, res, next) {
  try {
    const existing = await DeliveryPincode.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Pincode not found' });
    const updated = await DeliveryPincode.updateById(req.params.id, { isActive: !existing.isActive });
    res.json(updated);
  } catch (error) {
    next(error);
  }
}

export async function checkPincodePublic(req, res, next) {
  try {
    const { pincode } = req.params;
    if (!/^\d{6}$/.test(pincode)) {
      return res.status(400).json({ message: 'Invalid pincode format' });
    }
    const record = await DeliveryPincode.checkPincode(pincode);
    if (record) {
      res.json({
        pincode: record.pincode,
        city: record.city,
        state: record.state,
        serviceable: true,
        message: 'Delivery Available at your location',
      });
    } else {
      res.json({
        pincode,
        city: null,
        state: null,
        serviceable: false,
        message: 'Delivery Not Available for this pincode',
      });
    }
  } catch (error) {
    next(error);
  }
}
