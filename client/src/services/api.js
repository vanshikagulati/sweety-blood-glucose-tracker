import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sweety_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      if (!url.includes('/auth/login') && !url.includes('/auth/register')) {
        localStorage.removeItem('sweety_token');
        localStorage.removeItem('sweety_user');
        window.dispatchEvent(new Event('sweety:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((res) => res.data),
  login: (payload) => api.post('/auth/login', payload).then((res) => res.data),
  logout: () => api.post('/auth/logout').then((res) => res.data),
  getMe: () => api.get('/auth/me').then((res) => res.data),
};

export const readingsApi = {
  list: (params) => api.get('/readings', { params }).then((res) => res.data),
  getById: (id) => api.get(`/readings/${id}`).then((res) => res.data),
  create: (payload) => api.post('/readings', payload).then((res) => res.data),
  update: (id, payload) => api.put(`/readings/${id}`, payload).then((res) => res.data),
  remove: (id) => api.delete(`/readings/${id}`).then((res) => res.data),
};

export const reportsApi = {
  daily: (date) => api.get('/reports/daily', { params: { date } }).then((res) => res.data),
  monthToDate: (date) =>
    api.get('/reports/month-to-date', { params: { date } }).then((res) => res.data),
  monthly: (params) => api.get('/reports/monthly', { params }).then((res) => res.data),
};

export default api;
