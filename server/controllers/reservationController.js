const Reservation = require('../models/Reservation');
const asyncHandler = require('../utils/asyncHandler');
const { logActivity } = require('../utils/activityHelper');

const generateReservationId = (res) =>
  `R${res._id.toString().slice(-6).toUpperCase()}`;

// POST /api/reservations
const createReservation = asyncHandler(async (req, res) => {
  const { customerName, phone, email, date, time, numberOfGuests, specialRequest } = req.body;

  // Allow logged-in users to omit contact fields (prefilled from their account)
  const name = customerName || (req.user ? req.user.name : '');
  const contactPhone = phone || (req.user ? req.user.phone : '');
  const contactEmail = email || (req.user ? req.user.email : '');

  if (!name || !contactPhone || !contactEmail || !date || !time || !numberOfGuests) {
    return res.status(400).json({ message: 'Please fill in all required fields.' });
  }

  const guests = Number(numberOfGuests);
  if (!guests || guests < 1 || guests > 50) {
    return res.status(400).json({ message: 'Number of guests must be between 1 and 50.' });
  }

  const bookingDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (isNaN(bookingDate.getTime())) {
    return res.status(400).json({ message: 'Please provide a valid date.' });
  }
  if (bookingDate < today) {
    return res.status(400).json({ message: 'Reservation date cannot be in the past.' });
  }

  const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
  if (!timeRegex.test(time)) {
    return res.status(400).json({ message: 'Please provide a valid time (HH:MM 24h).' });
  }

  const reservation = await Reservation.create({
    user: req.user ? req.user._id : null,
    customerName: name,
    phone: contactPhone,
    email: contactEmail,
    date: bookingDate,
    time,
    numberOfGuests: guests,
    specialRequest: specialRequest || '',
  });

  await logActivity({
    type: 'reservation',
    action: 'Reservation created',
    description: `${reservation.customerName} requested a table for ${guests} on ${bookingDate.toDateString()}`,
    user: req.user ? req.user._id : null,
  });

  res.status(201).json({
    success: true,
    message: 'Your table reservation has been received.',
    reservation: {
      ...reservation.toObject(),
      reservationId: generateReservationId(reservation),
    },
  });
});

// GET /api/reservations/my  (customer - only own)
const getMyReservations = asyncHandler(async (req, res) => {
  const reservations = await Reservation.find({ user: req.user._id }).sort({ date: -1 });
  res.json({
    success: true,
    reservations: reservations.map((r) => ({
      ...r.toObject(),
      reservationId: generateReservationId(r),
    })),
  });
});

// GET /api/reservations  (admin, search + date filter + status filter + pagination)
const getAllReservations = asyncHandler(async (req, res) => {
  const { search, status, date, page = 1, limit = 10 } = req.query;
  const query = {};

  if (status && status !== 'All') query.status = status;

  if (date) {
    const d = new Date(date);
    if (!isNaN(d.getTime())) {
      const start = new Date(d.setHours(0, 0, 0, 0));
      const end = new Date(d.setHours(23, 59, 59, 999));
      query.date = { $gte: start, $lte: end };
    }
  }

  if (search && search.trim()) {
    query.$or = [
      { customerName: { $regex: search.trim(), $options: 'i' } },
      { phone: { $regex: search.trim(), $options: 'i' } },
      { email: { $regex: search.trim(), $options: 'i' } },
    ];
  }

  const total = await Reservation.countDocuments(query);
  const reservations = await Reservation.find(query)
    .sort({ createdAt: -1 })
    .limit(Number(limit))
    .skip((Number(page) - 1) * Number(limit));

  res.json({
    success: true,
    reservations: reservations.map((r) => ({
      ...r.toObject(),
      reservationId: generateReservationId(r),
    })),
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)) || 1,
  });
});

// GET /api/reservations/:id  (owner or admin)
const getReservationById = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) {
    return res.status(404).json({ message: 'Reservation not found.' });
  }

  const isOwner = req.user && reservation.user && reservation.user.toString() === req.user._id.toString();
  if (req.user.role !== 'admin' && !isOwner) {
    return res.status(403).json({ message: 'You can only view your own reservations.' });
  }

  res.json({
    success: true,
    reservation: {
      ...reservation.toObject(),
      reservationId: generateReservationId(reservation),
    },
  });
});

// PUT /api/reservations/:id/status  (admin)
const updateReservationStatus = asyncHandler(async (req, res) => {
  const { status, tableNumber } = req.body;
  const reservation = await Reservation.findById(req.params.id);

  if (!reservation) {
    return res.status(404).json({ message: 'Reservation not found.' });
  }

  const validStatuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid reservation status.' });
  }

  if (status) reservation.status = status;
  if (tableNumber !== undefined) {
    const table = Number(tableNumber);
    if (isNaN(table) || table < 1) {
      return res.status(400).json({ message: 'Please provide a valid table number.' });
    }
    reservation.tableNumber = table;
  }

  await reservation.save();

  await logActivity({
    type: 'reservation',
    action: `Reservation ${status || 'updated'}`,
    description: `${reservation.customerName}'s reservation was ${(status || 'updated').toLowerCase()}`,
    user: req.user._id,
  });

  res.json({
    success: true,
    message: 'Reservation updated.',
    reservation: { ...reservation.toObject(), reservationId: generateReservationId(reservation) },
  });
});

// DELETE /api/reservations/:id  (admin)
const deleteReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) {
    return res.status(404).json({ message: 'Reservation not found.' });
  }
  await reservation.deleteOne();
  await logActivity({
    type: 'reservation',
    action: 'Reservation deleted',
    description: `${reservation.customerName}'s reservation was deleted`,
    user: req.user._id,
  });
  res.json({ success: true, message: 'Reservation deleted.' });
});

module.exports = {
  createReservation,
  getMyReservations,
  getAllReservations,
  getReservationById,
  updateReservationStatus,
  deleteReservation,
};
