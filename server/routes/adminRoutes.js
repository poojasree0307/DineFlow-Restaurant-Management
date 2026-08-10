const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getRecentOrders,
  getActivity,
  getAdminCategories,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// Every admin route is protected server-side
router.get('/dashboard', protect, authorize('admin'), getDashboard);
router.get('/recent-orders', protect, authorize('admin'), getRecentOrders);
router.get('/activity', protect, authorize('admin'), getActivity);
router.get('/categories', protect, authorize('admin'), getAdminCategories);

module.exports = router;
