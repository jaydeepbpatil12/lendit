const jwt  = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware to protect routes that require authentication.
 * Expects a Bearer token in the Authorization header.
 */
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Extract token from "Bearer <token>"
      token = req.headers.authorization.split(' ')[1];

      // Verify the token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Special case: hardcoded admin token
      if (decoded.isAdmin && decoded.id === 'admin') {
        req.user = { _id: 'admin', id: 'admin', name: 'Admin', email: 'admin@gmail.com', isAdmin: true };
        return next();
      }

      // Attach the user (without password) to the request object
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ message: 'User not found, unauthorized' });
      }

      // Propagate isAdmin flag from token
      req.user.isAdmin = decoded.isAdmin === true || req.user.isAdmin === true;

      next();
    } catch (error) {
      console.error('Token verification failed:', error.message);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};

/**
 * Middleware that restricts access to admin users only.
 * Must be used AFTER the `protect` middleware.
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    return next();
  }
  return res.status(403).json({ message: 'Admin access required' });
};

module.exports = { protect, adminOnly };
