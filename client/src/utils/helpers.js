export const CATEGORIES = [
  'Starters',
  'Main Course',
  'Pasta',
  'Pizza',
  'Burgers',
  'Desserts',
  'Beverages',
  'Special Offers',
];

export const ORDER_STATUSES = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
export const PAYMENT_STATUSES = ['Pending', 'Paid', 'Failed'];
export const RESERVATION_STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
export const ORDER_TYPES = ['Dine In', 'Takeaway', 'Delivery'];
export const PAYMENT_METHODS = ['Cash on Delivery', 'Mock Card Payment'];

export const STATUS_STYLES = {
  Pending: 'badge-warning',
  Preparing: 'badge-info',
  Ready: 'badge-primary',
  Confirmed: 'badge-primary',
  Completed: 'badge-success',
  Cancelled: 'badge-danger',
  Failed: 'badge-danger',
  Paid: 'badge-success',
  active: 'badge-success',
  suspended: 'badge-danger',
};

export const formatDate = (value) => {
  if (!value) return '-';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const formatDateTime = (value) => {
  if (!value) return '-';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatCurrency = (value) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(Number(value || 0));

export const formatTime = (value) => {
  if (!value) return '-';
  const d = new Date(value);
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
};

export const timeAgo = (value) => {
  if (!value) return '';
  const seconds = Math.floor((Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
};

export const imageUrl = (image) => {
  const baseUrl = (
    import.meta.env.VITE_API_URL ||
    'http://localhost:5000/api'
  ).replace(/\/api\/?$/, '');

  if (typeof image === 'string') {
    if (image.startsWith('http')) {
      return image;
    }

    if (image.startsWith('/uploads/')) {
      return `${baseUrl}${image}`;
    }
  }

  return '/no-image.svg';
};

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') =>
  error?.response?.data?.message || error?.message || fallback;
