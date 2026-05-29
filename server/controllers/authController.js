const jwt  = require('jsonwebtoken');
const User = require('../models/User');

const ADMIN_EMAIL    = 'admin@gmail.com';
const ADMIN_PASSWORD = 'admin@123';

const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = async (req, res) => {
  const { name, phone, email, password, department, university } = req.body;

  try {
    // Prevent registering with the admin email
    if (email && email.toLowerCase() === ADMIN_EMAIL) {
      return res.status(400).json({ message: 'This email address cannot be used for registration.' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({ name, phone, email, password, department, university });

    res.status(201).json({
      _id:        user._id,
      name:       user.name,
      phone:      user.phone,
      email:      user.email,
      department: user.department,
      university: user.university,
      isAdmin:    false,
      token:      generateToken({ id: user._id, isAdmin: false }),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Authenticate user & return token
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    // ── Hardcoded admin check ────────────────────────────────────
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      return res.json({
        _id:        'admin',
        name:       'Admin',
        email:      ADMIN_EMAIL,
        department: 'Administration',
        university: 'LendIt HQ',
        isAdmin:    true,
        token:      generateToken({ id: 'admin', isAdmin: true }),
      });
    }

    // ── Regular user login ──────────────────────────────────────
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check if user is blocked
    if (user.isBlocked) {
      return res.status(403).json({
        message: `Your account has been blocked.${user.blockedReason ? ' Reason: ' + user.blockedReason : ''} Please contact support.`,
      });
    }

    res.json({
      _id:        user._id,
      name:       user.name,
      phone:      user.phone,
      email:      user.email,
      department: user.department,
      university: user.university,
      isAdmin:    user.isAdmin || false,
      token:      generateToken({ id: user._id, isAdmin: user.isAdmin || false }),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get current logged-in user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res) => {
  res.json(req.user);
};

module.exports = { registerUser, loginUser, getMe };
