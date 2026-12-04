import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('erp_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    const requestUrl = err.config?.url || '';
    if (err.response?.status === 401 && !requestUrl.includes('/auth/login')) {
      localStorage.removeItem('erp_token');
      window.dispatchEvent(new Event('erp:unauthorized'));
    }
    return Promise.reject(err);
  }
);

export default api;
