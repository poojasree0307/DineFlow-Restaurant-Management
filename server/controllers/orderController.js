const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const asyncHandler = require('../utils/asyncHandler');
const { logActivity } = require('../utils/activityHelper');

// POST /api/orders
const createOrder = asyncHandler(async (req, res) => {
  const { items, orderType, deliveryAddress, paymentMethod } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Your cart is empty.' });
  }
  if (!orderType || !['Dine In', 'Takeaway', 'Delivery'].includes(orderType)) {
    return res.status(400).json({ message: 'Please choose a valid order type.' });
  }
  if (!paymentMethod || !['Cash on Delivery', 'Mock Card Payment'].includes(paymentMethod)) {
    return res.status(400).json({ message: 'Please choose a valid payment method.' });
  }

  // Build order items from the live menu (server always uses real prices)
  const populated = [];
  for (const line of items) {
    const menuItem = await MenuItem.findById(line.menuItem);
    if (!menuItem) {
      return res.status(400).json({ message: 'One of the menu items no longer exists.' });
    }
    if (!menuItem.availability) {
      return res.status(400).json({ message: `${menuItem.name} is currently unavailable.` });
    }
    const quantity = Number(line.quantity);
    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: `Invalid quantity for ${menuItem.name}.` });
    }
    populated.push({
      menuItem: menuItem._id,
      name: menuItem.name,
      price: menuItem.price,
      quantity,
      image: menuItem.image,
    });
  }

  const subtotal = populated.reduce((sum, it) => sum + it.price * it.quantity, 0);
  const deliveryFee = orderType === 'Delivery' ? 4.99 : 0;
  const tax = subtotal * 0.08;
  const totalAmount = Number((subtotal + tax + deliveryFee).toFixed(2));

  const order = await Order.create({
    user: req.user._id,
    items: populated,
    totalAmount,
    orderType,
    deliveryAddress:
      orderType === 'Delivery'
        ? {
            street: deliveryAddress?.street || '',
            city: deliveryAddress?.city || '',
            postalCode: deliveryAddress?.postalCode || '',
          }
        : { street: '', city: '', postalCode: '' },
    paymentMethod,
    paymentStatus: paymentMethod === 'Mock Card Payment' ? 'Paid' : 'Pending',
    orderStatus: 'Pending',
  });

  await logActivity({
    type: 'order',
    action: 'New order received',
    description: `Order ${order.orderNumber} placed (${order.orderType})`,
    user: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Order placed successfully!',
    order,
  });
});

// GET /api/orders/my  (customer - own orders only)
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

// GET /api/orders  (admin, search + filters + pagination)
const getAllOrders = asyncHandler(async (req, res) => {
  const { search, orderStatus, paymentStatus, orderType, page = 1, limit = 10 } = req.query;
  const query = {};

  if (orderStatus && orderStatus !== 'All') query.orderStatus = orderStatus;
  if (paymentStatus && paymentStatus !== 'All') query.paymentStatus = paymentStatus;
  if (orderType && orderType !== 'All') query.orderType = orderType;

  if (search && search.trim()) {
    query.$or = [
      { orderNumber: { $regex: search.trim(), $options: 'i' } },
    ];
    // also match by customer name via join below if no id
  }

  const total = await Order.countDocuments(query);
  const orders = await Order.find(query)
    .populate('user', 'name email phone')
    .sort({ createdAt: -1 })
    .limit(Number(limit))
    .skip((Number(page) - 1) * Number(limit));

  let filtered = orders;
  if (search && search.trim()) {
    const s = search.trim().toLowerCase();
    filtered = orders.filter((o) =>
      o.orderNumber.toLowerCase().includes(s) ||
      (o.user && (o.user.name || '').toLowerCase().includes(s))
    );
    // totals reflect the count of pre-filter list; acceptable for search UX
  }

  res.json({
    success: true,
    orders: filtered,
    total: filtered.length,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)) || 1,
  });
});

// GET /api/orders/:id  (owner or admin)
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) {
    return res.status(404).json({ message: 'Order not found.' });
  }

  const isOwner = order.user && order.user._id.toString() === req.user._id.toString();
  if (req.user.role !== 'admin' && !isOwner) {
    return res.status(403).json({ message: 'You can only view your own orders.' });
  }

  res.json({ success: true, order });
});

// PUT /api/orders/:id/status  (admin)
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({ message: 'Order not found.' });
  }

  const validOrder = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
  const validPayment = ['Pending', 'Paid', 'Failed'];

  if (orderStatus && !validOrder.includes(orderStatus)) {
    return res.status(400).json({ message: 'Invalid order status.' });
  }
  if (paymentStatus && !validPayment.includes(paymentStatus)) {
    return res.status(400).json({ message: 'Invalid payment status.' });
  }

  if (orderStatus) order.orderStatus = orderStatus;
  if (paymentStatus) order.paymentStatus = paymentStatus;

  await order.save();

  await logActivity({
    type: 'order',
    action: `Order ${orderStatus || 'status updated'}`,
    description: `Order ${order.orderNumber} is now ${(orderStatus || paymentStatus || 'updated').toLowerCase()}`,
    user: req.user._id,
  });

  res.json({ success: true, message: 'Order updated.', order });
});

// DELETE /api/orders/:id  (admin)
const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ message: 'Order not found.' });
  }
  await order.deleteOne();
  await logActivity({
    type: 'order',
    action: 'Order deleted',
    description: `Order ${order.orderNumber} was deleted`,
    user: req.user._id,
  });
  res.json({ success: true, message: 'Order deleted.' });
});

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
};
