import api from './api';

export const getDashboard = () => api.get('/admin/dashboard');
export const getRecentOrders = () => api.get('/admin/recent-orders');
export const getActivity = () => api.get('/admin/activity');
export const getAdminCategories = () => api.get('/admin/categories');
