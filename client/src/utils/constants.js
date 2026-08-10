export const SITE = {
  name: 'DineFlow',
  tagline: 'Where Every Meal Becomes a Memory.',
  address: '24 Bloomfield Avenue, London, W1T 3AF',
  phone: '+44 20 7946 0821',
  email: 'hello@dineflow.com',
  hours: [
    { day: 'Monday – Thursday', time: '11:00 – 22:00' },
    { day: 'Friday – Saturday', time: '11:00 – 23:30' },
    { day: 'Sunday', time: '10:00 – 21:00' },
  ],
  social: {
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    twitter: 'https://twitter.com',
  },
};

export const ORDER_TYPES = ['Dine In', 'Takeaway', 'Delivery'];
export const PAYMENT_METHODS = ['Cash on Delivery', 'Mock Card Payment'];
export const ORDER_STATUSES = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
export const PAYMENT_STATUSES = ['Pending', 'Paid', 'Failed'];
export const RESERVATION_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Menu', to: '/menu' },
  { label: 'Reservations', to: '/reserve' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export const ADMIN_NAV = [
  { label: 'Dashboard', to: '/admin', icon: 'LayoutDashboard' },
  { label: 'Menu', to: '/admin/menu', icon: 'UtensilsCrossed' },
  { label: 'Orders', to: '/admin/orders', icon: 'ShoppingBag' },
  { label: 'Reservations', to: '/admin/reservations', icon: 'CalendarDays' },
  { label: 'Customers', to: '/admin/customers', icon: 'Users' },
  { label: 'Activity', to: '/admin/activity', icon: 'Activity' },
];

export const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=75',
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=75',
  'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1400&q=75',
];

export const REVIEWS = [
  {
    name: 'Sophie L.',
    role: 'Regular guest',
    text: 'The truffle risotto is hands down the best I have had in London. The atmosphere is warm, calm and genuinely elegant.',
    rating: 5,
  },
  {
    name: 'James W.',
    role: 'Anniversary dinner',
    text: 'We booked a table for our anniversary and the staff made it unforgettable. The lavender crème brûlée was a dream.',
    rating: 5,
  },
  {
    name: 'Amara O.',
    role: 'Family lunch',
    text: 'Beautiful space, generous portions and incredibly kind service. The kids loved the pizza, and so did we.',
    rating: 4,
  },
  {
    name: 'David C.',
    role: 'Birthday celebration',
    text: 'Booked online in seconds, the reservation was confirmed promptly, and the evening was perfect from start to finish.',
    rating: 5,
  },
];
