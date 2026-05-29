import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.message || 'Something went wrong';
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
      return Promise.reject(err);
    }
    if (err.response?.status >= 500) toast.error(message);
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/password', data),
};

export const habitsAPI = {
  getAll: (params) => api.get('/habits', { params }),
  getOne: (id) => api.get(`/habits/${id}`),
  create: (data) => api.post('/habits', data),
  update: (id, data) => api.put(`/habits/${id}`, data),
  delete: (id) => api.delete(`/habits/${id}`),
  reorder: (orderedIds) => api.put('/habits/reorder', { orderedIds }),
};

export const completionsAPI = {
  getAll: (params) => api.get('/completions', { params }),
  toggle: (habitId, data) => api.post(`/completions/toggle/${habitId}`, data),
  logSession: (habitId, data) => api.post(`/completions/session/${habitId}`, data),
  deleteSession: (habitId, date) => api.delete(`/completions/session/${habitId}`, { data: { date } }),
  bulk: (completions) => api.post('/completions/bulk', { completions }),
  updateNote: (id, note) => api.put(`/completions/${id}/note`, { note }),
};

export const templatesAPI = {
  getAll: (params) => api.get('/templates', { params }),
  useTemplate: (id) => api.post(`/templates/${id}/use`),
};

export const statsAPI = {
  getOverview: () => api.get('/stats/overview'),
  getHeatmap: (year) => api.get('/stats/heatmap', { params: { year } }),
  getCategories: () => api.get('/stats/categories'),
  getWeekly: () => api.get('/stats/weekly'),
};

export default api;
