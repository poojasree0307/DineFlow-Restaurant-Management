const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { logActivity } = require('../utils/activityHelper');

// GET /api/users  (admin, search + role filter + pagination)
const getUsers = asyncHandler(async (req, res) => {
  const { search, role, status, page = 1, limit = 10 } = req.query;
  const query = {};

  if (role && role !== 'All') query.role = role;
  if (status && status !== 'All') query.status = status;

  if (search && search.trim()) {
    query.$or = [
      { name: { $regex: search.trim(), $options: 'i' } },
      { email: { $regex: search.trim(), $options: 'i' } },
      { phone: { $regex: search.trim(), $options: 'i' } },
    ];
  }

  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .sort({ createdAt: -1 })
    .limit(Number(limit))
    .skip((Number(page) - 1) * Number(limit));

  res.json({
    success: true,
    users: users.map((u) => u.toSafeJSON()),
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)) || 1,
  });
});

// GET /api/users/:id  (admin)
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }
  res.json({ success: true, user: user.toSafeJSON() });
});

// PUT /api/users/:id  (admin - change role / status)
const updateUser = asyncHandler(async (req, res) => {
  const { role, status, name, phone } = req.body;
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }

  // Never allow demoting the last admin
  if (role && role !== user.role) {
    if (user.role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return res.status(400).json({ message: 'You cannot change the role of the last admin.' });
      }
    }
    if (!['customer', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role.' });
    }
    user.role = role;
  }

  if (status && ['active', 'suspended'].includes(status)) user.status = status;
  if (name) user.name = name;
  if (phone) user.phone = phone;

  await user.save();

  await logActivity({
    type: 'user',
    action: 'User updated',
    description: `${user.name}'s account was updated`,
    user: req.user._id,
  });

  res.json({ success: true, message: 'User updated.', user: user.toSafeJSON() });
});

// DELETE /api/users/:id  (admin)
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }
  if (user._id.toString() === req.user._id.toString()) {
    return res.status(400).json({ message: 'You cannot delete your own account.' });
  }
  if (user.role === 'admin') {
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount <= 1) {
      return res.status(400).json({ message: 'You cannot delete the last admin.' });
    }
  }

  await user.deleteOne();

  await logActivity({
    type: 'user',
    action: 'User deleted',
    description: `${user.name}'s account was deleted`,
    user: req.user._id,
  });

  res.json({ success: true, message: 'User deleted.' });
});

module.exports = { getUsers, getUserById, updateUser, deleteUser };
