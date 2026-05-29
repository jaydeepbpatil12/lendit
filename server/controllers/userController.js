const User = require('../models/User');

/**
 * @desc    Get current user's full profile
 * @route   GET /api/users/profile
 * @access  Private
 */
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Update current user's profile (name, phone, department, university, avatar)
 * @route   PUT /api/users/profile
 * @access  Private
 */
const updateProfile = async (req, res) => {
  try {
    const { name, phone, department, university, avatar } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name)       user.name       = name;
    if (phone)      user.phone      = phone;
    if (department) user.department = department;
    if (university !== undefined) user.university = university;
    if (avatar !== undefined)    user.avatar     = avatar;

    const updated = await user.save();

    res.json({
      _id:        updated._id,
      name:       updated.name,
      phone:      updated.phone,
      email:      updated.email,
      department: updated.department,
      university: updated.university,
      avatar:     updated.avatar,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = { getProfile, updateProfile };
