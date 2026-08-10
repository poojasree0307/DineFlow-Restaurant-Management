import api from './api';

export const createReservation = (payload) => api.post('/reservations', payload);
export const getMyReservations = () => api.get('/reservations/my');
export const getAllReservations = (params) => api.get('/reservations', { params });
export const updateReservationStatus = (id, payload) => api.put(`/reservations/${id}/status`, payload);
export const deleteReservation = (id) => api.delete(`/reservations/${id}`);
