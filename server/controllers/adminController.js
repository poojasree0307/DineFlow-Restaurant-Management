const Order = require('../models/Order');
const User = require('../models/User');
const MenuItem = require('../models/MenuItem');
const Reservation = require('../models/Reservation');
const Activity = require('../models/Activity');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/admin/dashboard
const getDashboard = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [
    totalCustomers,
    totalMenuItems,
    totalOrders,
    revenueAgg,
    todaysReservations,
    pendingOrders,
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    MenuItem.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' }, paymentStatus: { $ne: 'Failed' } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
    Reservation.countDocuments({ date: { $gte: today, $lt: tomorrow }, status: { $ne: 'Cancelled' } }),
    Order.countDocuments({ orderStatus: 'Pending' }),
  ]);

  const totalRevenue = revenueAgg[0]?.total || 0;

  // Revenue over the last 7 days
  const revenueByDay = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000) },
        orderStatus: { $ne: 'Cancelled' },
        paymentStatus: { $ne: 'Failed' },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        total: { $sum: '$totalAmount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // Order status breakdown
  const orderByStatus = await Order.aggregate([
    { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
  ]);

  // Reservation activity over the last 7 days
  const reservationByDay = await Reservation.aggregate([
    { $match: { createdAt: { $gte: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000) } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({
    success: true,
    stats: {
      totalCustomers,
      totalMenuItems,
      totalOrders,
      totalRevenue,
      todaysReservations,
      pendingOrders,
    },
    charts: {
      revenueByDay,
      orderByStatus,
      reservationByDay,
    },
  });
});

// GET /api/admin/recent-orders
const getRecentOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .limit(8);
  res.json({ success: true, orders });
});

// GET /api/admin/activity
const getActivity = asyncHandler(async (req, res) => {
  const activities = await Activity.find()
    .populate('user', 'name')
    .sort({ createdAt: -1 })
    .limit(50);
  res.json({ success: true, activities });
});

// GET /api/admin/categories (with counts)
const getAdminCategories = asyncHandler(async (req, res) => {
  const categories = await MenuItem.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
  res.json({
    success: true,
    categories: categories.map((c) => ({ name: c._id, count: c.count })),
  });
});

module.exports = { getDashboard, getRecentOrders, getActivity, getAdminCategories };
