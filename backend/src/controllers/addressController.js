import * as Address from '../models/Address.js';

export async function getAddresses(req, res, next) {
  try {
    const addresses = await Address.findByUser(req.user.id, { createdAt: -1 });
    res.json(addresses);
  } catch (error) {
    next(error);
  }
}

export async function createAddress(req, res, next) {
  try {
    const data = { ...req.body, user: req.user.id };

    if (data.latitude != null && data.longitude != null) {
      data.latitude = parseFloat(data.latitude);
      data.longitude = parseFloat(data.longitude);
    }

    if (data.isDefault) {
      await Address.clearDefaultForOthers(req.user.id, null);
    }

    const address = await Address.create(data);
    res.status(201).json(address);
  } catch (error) {
    next(error);
  }
}

export async function updateAddress(req, res, next) {
  try {
    const data = { ...req.body };

    if (data.latitude != null && data.longitude != null) {
      data.latitude = parseFloat(data.latitude);
      data.longitude = parseFloat(data.longitude);
    }

    const address = await Address.updateById(req.params.id, req.user.id, data);
    if (!address) {
      return res.status(404).json({ message: 'Address not found' });
    }

    res.json(address);
  } catch (error) {
    next(error);
  }
}

export async function deleteAddress(req, res, next) {
  try {
    const address = await Address.deleteById(req.params.id, req.user.id);
    if (!address) {
      return res.status(404).json({ message: 'Address not found' });
    }
    res.json({ message: 'Address deleted' });
  } catch (error) {
    next(error);
  }
}

export async function setDefaultAddress(req, res, next) {
  try {
    const address = await Address.setDefault(req.params.id, req.user.id);
    if (!address) {
      return res.status(404).json({ message: 'Address not found' });
    }
    res.json(address);
  } catch (error) {
    next(error);
  }
}
