import api from './api';

export const getMenu = (params) => api.get('/menu', { params });
export const getMenuItem = (id) => api.get(`/menu/${id}`);
export const getCategories = () => api.get('/menu/categories');
export const createMenuItem = (formData) => api.post('/menu', formData);
export const updateMenuItem = (id, formData) => api.put(`/menu/${id}`, formData);
export const deleteMenuItem = (id) => api.delete(`/menu/${id}`);
