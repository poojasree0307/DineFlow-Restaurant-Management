const express = require('express');
const router = express.Router();
const {
  createReservation,
  getMyReservations,
  getAllReservations,
  getReservationById,
  updateReservationStatus,
  deleteReservation,
} = require('../controllers/reservationController');
const { protect, protectOptional, authorize } = require('../middleware/auth');

// Public - anyone can make a reservation (logged-in users are auto-linked)
router.post('/', protectOptional, createReservation);

// Customer - own reservations
router.get('/my', protect, getMyReservations);

// Admin - manage all reservations
router.get('/', protect, authorize('admin'), getAllReservations);
router.get('/:id', protect, getReservationById);
router.put('/:id/status', protect, authorize('admin'), updateReservationStatus);
router.delete('/:id', protect, authorize('admin'), deleteReservation);

module.exports = router;
