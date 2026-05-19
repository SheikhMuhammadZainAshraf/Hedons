const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.split(' ')[1] : null;

    if (!token) {
      res.status(401);
      throw new Error('Not authorized, token missing');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      res.status(401);
      throw new Error('Not authorized, user not found');
    }

    if (req.user.status === 'blocked') {
      res.status(403);
      throw new Error('This account is blocked');
    }

    next();
  } catch (error) {
    if (res.statusCode === 200 || error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      res.status(401);
    }
    next(error);
  }
}

function adminOnly(req, res, next) {
  if (req.user && req.user.role === 'admin') {
    return next();
  }

  res.status(403);
  return next(new Error('Admin access required'));
}

module.exports = { protect, adminOnly };
