import api from './api';

export const createOrder = (payload) => api.post('/orders', payload);
export const getMyOrders = () => api.get('/orders/my');
export const getAllOrders = (params) => api.get('/orders', { params });
export const getOrderById = (id) => api.get(`/orders/${id}`);
export const updateOrderStatus = (id, payload) => api.put(`/orders/${id}/status`, payload);
export const deleteOrder = (id) => api.delete(`/orders/${id}`);
