const User = require('../models/User');
const generateToken = require('../utils/generateToken');

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function isEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isStrongPassword(password) {
  return typeof password === 'string' && password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
}

function authResponse(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    token: generateToken(user._id)
  };
}

async function signup(req, res, next) {
  try {
    const { name, phone, password, confirm } = req.body;
    const email = normalizeEmail(req.body.email);

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email, and password are required');
    }

    if (!isEmail(email)) {
      res.status(400);
      throw new Error('A valid email is required');
    }

    if (!isStrongPassword(password)) {
      res.status(400);
      throw new Error('Password must be at least 8 characters and include a letter and number');
    }

    if (confirm && password !== confirm) {
      res.status(400);
      throw new Error('Passwords do not match');
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(409);
      throw new Error('Email is already registered');
    }

    const user = await User.create({ name: String(name).trim(), email, phone, password });
    res.status(201).json(authResponse(user));
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const email = normalizeEmail(req.body.email);
    const { password } = req.body;

    if (!isEmail(email) || !password) {
      res.status(400);
      throw new Error('Email and password are required');
    }

    const user = await User.findOne({ email });

    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    if (user.status === 'blocked') {
      res.status(403);
      throw new Error('This account is blocked. Please contact support.');
    }

    res.json(authResponse(user));
  } catch (error) {
    next(error);
  }
}

async function me(req, res) {
  res.json(req.user);
}

module.exports = { signup, login, me };
