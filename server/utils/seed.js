/* eslint-disable no-console */
/**
 * Database seed script for DineFlow.
 *
 *   npm run seed            -> wipe & reseed fresh demo data
 *   npm run seed:destroy    -> delete everything without reseeding
 *
 * Demo credentials (see README):
 *   Admin:    admin@dineflow.com  / admin123
 *   Customer: customer@dineflow.com / customer123
 */
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/User');
const MenuItem = require('../models/MenuItem');
const Reservation = require('../models/Reservation');
const Order = require('../models/Order');
const Activity = require('../models/Activity');

const IMG = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=70`;

const menuItems = [
  {
    name: 'Truffle Mushroom Risotto',
    description:
      'Creamy arborio rice slow-cooked with wild mushrooms, finished with shaved black truffle and parmesan.',
    price: 18.5,
    category: 'Main Course',
    image: IMG('photo-1476124369491-e7addf5db371'),
    ingredients: ['Arborio rice', 'Wild mushrooms', 'Black truffle', 'Parmesan', 'White wine'],
    preparationTime: 35,
    rating: 4.8,
  },
  {
    name: 'Roasted Butternut Soup',
    description:
      'Velvety roasted butternut squash soup topped with toasted pumpkin seeds and a swirl of cream.',
    price: 8.9,
    category: 'Starters',
    image: IMG('photo-1547592166-23ac45744acd'),
    ingredients: ['Butternut squash', 'Cream', 'Pumpkin seeds', 'Garlic', 'Vegetable stock'],
    preparationTime: 20,
    rating: 4.6,
  },
  {
    name: 'Pesto Penne with Cherry Tomatoes',
    description:
      'Al dente penne tossed in house basil pesto with blistered cherry tomatoes and shaved parmesan.',
    price: 13.75,
    category: 'Pasta',
    image: IMG('photo-1473093295043-cdd812d0e601'),
    ingredients: ['Penne', 'Basil pesto', 'Cherry tomatoes', 'Parmesan', 'Olive oil'],
    preparationTime: 25,
    rating: 4.7,
  },
  {
    name: 'Margherita Pizza',
    description:
      'Classic thin-crust pizza with San Marzano tomato sauce, fresh mozzarella and basil.',
    price: 12.4,
    category: 'Pizza',
    image: IMG('photo-1513104890138-7c749659a591'),
    ingredients: ['Pizza dough', 'San Marzano tomatoes', 'Fresh mozzarella', 'Basil'],
    preparationTime: 20,
    rating: 4.5,
  },
  {
    name: 'Smoked BBQ Bacon Burger',
    description:
      'Juicy beef patty, smoked cheddar, crispy bacon and tangy BBQ sauce in a toasted brioche bun.',
    price: 14.9,
    category: 'Burgers',
    image: IMG('photo-1568901346375-23c9450c58cd'),
    ingredients: ['Beef patty', 'Brioche bun', 'Bacon', 'Smoked cheddar', 'BBQ sauce'],
    preparationTime: 22,
    rating: 4.8,
  },
  {
    name: 'Lavender Crème Brûlée',
    description:
      'Silky vanilla custard infused with dried lavender, topped with a crackling caramel crust.',
    price: 9.5,
    category: 'Desserts',
    image: IMG('photo-1470324161839-ce2bb6fa6bc3'),
    ingredients: ['Cream', 'Vanilla', 'Lavender buds', 'Egg yolks', 'Caramel'],
    preparationTime: 30,
    rating: 4.9,
  },
  {
    name: 'Iced Lavender Latte',
    description:
      'Espresso, cold milk and a delicate lavender syrup served over ice with a silky foam top.',
    price: 6.8,
    category: 'Beverages',
    image: IMG('photo-1517701550927-30cf4ba1dba5'),
    ingredients: ['Espresso', 'Milk', 'Lavender syrup', 'Ice'],
    preparationTime: 8,
    rating: 4.7,
  },
  {
    name: 'Charcoal Grilled Salmon',
    description:
      'Atlantic salmon grilled over charcoal with lemon butter, asparagus and smashed potatoes.',
    price: 22.9,
    category: 'Special Offers',
    image: IMG('photo-1467003909585-2f8a72700288'),
    ingredients: ['Salmon', 'Lemon butter', 'Asparagus', 'Potatoes'],
    preparationTime: 35,
    rating: 4.9,
  },
  {
    name: 'Crispy Calamari',
    description:
      'Golden-fried calamari rings served with lemon aioli and a sprinkle of sea salt.',
    price: 10.25,
    category: 'Starters',
    image: IMG('photo-1599487488170-d11ec9c172f0'),
    ingredients: ['Calamari', 'Flour coating', 'Lemon aioli', 'Sea salt'],
    preparationTime: 18,
    rating: 4.4,
  },
  {
    name: 'Beef Stroganoff Pasta',
    description:
      'Tender beef strips in a rich sour cream mushroom sauce served over fettuccine.',
    price: 16.9,
    category: 'Pasta',
    image: IMG('photo-1563379926898-05f4575a45d8'),
    ingredients: ['Fettuccine', 'Beef strips', 'Mushrooms', 'Sour cream', 'Paprika'],
    preparationTime: 30,
    rating: 4.6,
  },
  {
    name: 'Quattro Formaggi Pizza',
    description:
      'Four cheese blend on a thin crispy base: mozzarella, gorgonzola, fontina and parmesan.',
    price: 15.6,
    category: 'Pizza',
    image: IMG('photo-1574071318508-1cdbab80d002'),
    ingredients: ['Pizza dough', 'Mozzarella', 'Gorgonzola', 'Fontina', 'Parmesan'],
    preparationTime: 22,
    rating: 4.7,
  },
  {
    name: 'Grilled Vegetable Stack',
    description:
      'Layered grilled vegetables with grilled halloumi, balsamic glaze and fresh herbs.',
    price: 13.2,
    category: 'Main Course',
    image: IMG('photo-1512621776951-a57141f2eefd'),
    ingredients: ['Zucchini', 'Peppers', 'Halloumi', 'Balsamic glaze', 'Herbs'],
    preparationTime: 25,
    rating: 4.3,
  },
  {
    name: 'New York Cheesecake',
    description:
      'Baked classic cheesecake with a buttery biscuit base and a berry compote topping.',
    price: 8.4,
    category: 'Desserts',
    image: IMG('photo-1533134242443-d4fd215305ad'),
    ingredients: ['Cream cheese', 'Biscuit base', 'Sugar', 'Berry compote'],
    preparationTime: 40,
    rating: 4.8,
  },
  {
    name: 'House Sangria',
    description:
      'Red wine infused with seasonal fruits, orange liqueur and a hint of cinnamon.',
    price: 7.5,
    category: 'Beverages',
    image: IMG('photo-1551538827-9c037cb4f32a'),
    ingredients: ['Red wine', 'Seasonal fruits', 'Orange liqueur', 'Cinnamon'],
    preparationTime: 10,
    rating: 4.5,
  },
  {
    name: 'Vegan Buddha Bowl',
    description:
      'Quinoa, roasted chickpeas, avocado, kale and tahini dressing in a nourishing bowl.',
    price: 13.9,
    category: 'Special Offers',
    image: IMG('photo-1512621776951-a57141f2eefd'),
    ingredients: ['Quinoa', 'Chickpeas', 'Avocado', 'Kale', 'Tahini dressing'],
    preparationTime: 20,
    rating: 4.6,
  },
  {
    name: 'Loaded Sweet Potato Fries',
    description:
      'Crispy sweet potato fries topped with melted cheese, jalapeños and a chipotle dip.',
    price: 8.95,
    category: 'Burgers',
    image: IMG('photo-1541592106381-b31e9677c0e5'),
    ingredients: ['Sweet potato', 'Cheddar', 'Jalapeños', 'Chipotle dip'],
    preparationTime: 15,
    rating: 4.2,
  },
];

const reservations = [
  { customerName: 'Sophie Laurent', phone: '+44 7700 900001', email: 'sophie@example.com', date: new Date(Date.now() + 2 * 86400000), time: '19:30', numberOfGuests: 4, tableNumber: 6, status: 'Pending', specialRequest: 'Window table if possible' },
  { customerName: 'James Whitfield', phone: '+44 7700 900002', email: 'james@example.com', date: new Date(Date.now() + 3 * 86400000), time: '20:00', numberOfGuests: 2, tableNumber: 3, status: 'Confirmed', specialRequest: 'Anniversary - surprise dessert please' },
  { customerName: 'Amara Okafor', phone: '+44 7700 900003', email: 'amara@example.com', date: new Date(Date.now() + 1 * 86400000), time: '13:00', numberOfGuests: 6, tableNumber: 8, status: 'Confirmed', specialRequest: 'High chair needed' },
  { customerName: 'Elena Petrov', phone: '+44 7700 900004', email: 'elena@example.com', date: new Date(Date.now() - 2 * 86400000), time: '18:45', numberOfGuests: 3, tableNumber: 2, status: 'Completed', specialRequest: '' },
  { customerName: 'David Chen', phone: '+44 7700 900005', email: 'david@example.com', date: new Date(Date.now() + 4 * 86400000), time: '21:00', numberOfGuests: 8, tableNumber: null, status: 'Pending', specialRequest: 'Birthday celebration, bring cake' },
  { customerName: 'Maria Garcia', phone: '+44 7700 900006', email: 'maria@example.com', date: new Date(Date.now() - 1 * 86400000), time: '12:30', numberOfGuests: 2, tableNumber: 1, status: 'Completed', specialRequest: 'Vegan options please' },
  { customerName: 'Oliver Smith', phone: '+44 7700 900007', email: 'oliver@example.com', date: new Date(Date.now() + 5 * 86400000), time: '19:00', numberOfGuests: 5, tableNumber: null, status: 'Cancelled', specialRequest: '' },
];

const seed = async () => {
  const destroy = process.argv.includes('--destroy');

  await Promise.all([
    User.deleteMany({}),
    MenuItem.deleteMany({}),
    Reservation.deleteMany({}),
    Order.deleteMany({}),
    Activity.deleteMany({}),
  ]);

  if (destroy) {
    console.log('All data destroyed. Database is empty.');
    return;
  }

  // Users ---------------------------------------------------------------
  const admin = await User.create({
    name: 'DineFlow Admin',
    email: 'admin@dineflow.com',
    phone: '+44 7700 900100',
    password: 'admin123',
    role: 'admin',
  });

  const customer = await User.create({
    name: 'Emma Johnson',
    email: 'customer@dineflow.com',
    phone: '+44 7700 900101',
    password: 'customer123',
    role: 'customer',
  });

  const demoUsers = await User.create([
    { name: 'Noah Williams', email: 'noah.w@example.com', phone: '+44 7700 900102', password: 'password123', role: 'customer' },
    { name: 'Isabella Brown', email: 'isabella.b@example.com', phone: '+44 7700 900103', password: 'password123', role: 'customer' },
    { name: 'Liam Taylor', email: 'liam.t@example.com', phone: '+44 7700 900104', password: 'password123', role: 'customer' },
    { name: 'Charlotte Davis', email: 'charlotte.d@example.com', phone: '+44 7700 900105', password: 'password123', role: 'customer' },
  ]);

  console.log(`Users seeded: ${1 + 1 + demoUsers.length}`);

  // Menu ----------------------------------------------------------------
  const items = await MenuItem.insertMany(menuItems);
  console.log(`Menu items seeded: ${items.length}`);

  const byName = (n) => items.find((i) => i.name === n);
  const sampleItems = (count, pool) => {
    const arr = [];
    for (let i = 0; i < count; i += 1) {
      const item = pool[i % pool.length];
      arr.push({
        menuItem: item._id,
        name: item.name,
        price: item.price,
        quantity: 1 + (i % 2),
        image: item.image,
      });
    }
    return arr;
  };

  // Orders --------------------------------------------------------------
  const daysAgo = (n) => new Date(Date.now() - n * 86400000);

  const ordersData = [
    { user: customer, type: 'Dine In', pay: 'Mock Card Payment', payStatus: 'Paid', status: 'Completed', items: sampleItems(2, [byName('Truffle Mushroom Risotto'), byName('Lavender Crème Brûlée')]), days: 5 },
    { user: demoUsers[0], type: 'Takeaway', pay: 'Cash on Delivery', payStatus: 'Paid', status: 'Completed', items: sampleItems(2, [byName('Smoked BBQ Bacon Burger'), byName('Loaded Sweet Potato Fries')]), days: 4 },
    { user: demoUsers[1], type: 'Delivery', pay: 'Mock Card Payment', payStatus: 'Paid', status: 'Completed', items: sampleItems(3, [byName('Margherita Pizza'), byName('Iced Lavender Latte')]), days: 3 },
    { user: demoUsers[2], type: 'Dine In', pay: 'Cash on Delivery', payStatus: 'Pending', status: 'Preparing', items: sampleItems(2, [byName('Pesto Penne with Cherry Tomatoes'), byName('House Sangria')]), days: 1 },
    { user: customer, type: 'Delivery', pay: 'Mock Card Payment', payStatus: 'Paid', status: 'Ready', items: sampleItems(2, [byName('Charcoal Grilled Salmon'), byName('New York Cheesecake')]), days: 0 },
    { user: demoUsers[3], type: 'Takeaway', pay: 'Cash on Delivery', payStatus: 'Pending', status: 'Pending', items: sampleItems(2, [byName('Crispy Calamari'), byName('Quattro Formaggi Pizza')]), days: 0 },
  ];

  for (const o of ordersData) {
    const subtotal = o.items.reduce((s, it) => s + it.price * it.quantity, 0);
    const fee = o.type === 'Delivery' ? 4.99 : 0;
    const total = Number((subtotal + subtotal * 0.08 + fee).toFixed(2));
    const order = await Order.create({
      user: o.user._id,
      items: o.items,
      totalAmount: total,
      orderType: o.type,
      deliveryAddress:
        o.type === 'Delivery'
          ? { street: '14 Bloom Lane', city: 'London', postalCode: 'SW1A 1AA' }
          : { street: '', city: '', postalCode: '' },
      paymentMethod: o.pay,
      paymentStatus: o.payStatus,
      orderStatus: o.status,
    });
    await Order.updateOne({ _id: order._id }, { $set: { createdAt: daysAgo(o.days), updatedAt: daysAgo(o.days) } });
  }
  console.log(`Orders seeded: ${ordersData.length}`);

  // Reservations --------------------------------------------------------
  // Attach demo users where email matches, otherwise leave as guest
  const userByEmail = {};
  [customer, ...demoUsers].forEach((u) => { userByEmail[u.email] = u; });
  for (const r of reservations) {
    const owner = userByEmail[r.email];
    await Reservation.create({ ...r, user: owner ? owner._id : null });
  }
  console.log(`Reservations seeded: ${reservations.length}`);

  // Activity ------------------------------------------------------------
  const activities = [
    { type: 'menu', action: 'Menu item added', description: 'Vegan Buddha Bowl was added to the menu', user: admin._id },
    { type: 'order', action: 'New order received', description: 'Order placed (Delivery)', user: customer._id },
    { type: 'reservation', action: 'Reservation confirmed', description: "Sophie Laurent's reservation was confirmed", user: admin._id },
    { type: 'user', action: 'New customer registered', description: 'Charlotte Davis created a new account', user: demoUsers[3]._id },
    { type: 'order', action: 'Order status updated', description: 'Order is now preparing', user: admin._id },
  ];
  await Activity.insertMany(activities.map((a, i) => ({
    ...a,
    createdAt: daysAgo(i),
    updatedAt: daysAgo(i),
  })));

  console.log('\n\x1b[35mDineFlow\x1b[0m seed complete!');
  console.log('\nDemo accounts:');
  console.log('  Admin:    admin@dineflow.com / admin123');
  console.log('  Customer: customer@dineflow.com / customer123');
};

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected. Seeding...');
    return seed();
  })
  .then(() => mongoose.disconnect())
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exit(1);
  });
