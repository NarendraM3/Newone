import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import * as User from '../models/User.js';
import { rowToUser } from '../models/User.js';

function generateToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

export async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body;

    const exists = await User.findByEmail(email);
    if (exists) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const user = await User.create({ name, email, password, phone });
    const token = generateToken(user.id);

    res.status(201).json({ token, user });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user.id);
    const { password: _, ...userWithoutPassword } = user;
    res.json({ token, user: rowToUser(userWithoutPassword) });
  } catch (error) {
    next(error);
  }
}

export async function getProfile(req, res, next) {
  try {
    const wishlist = await User.getWishlist(req.user.id);
    res.json({ ...req.user, wishlist });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { name, phone, avatar } = req.body;
    const user = await User.updateById(req.user.id, { name, phone, avatar });
    res.json(user);
  } catch (error) {
    next(error);
  }
}
