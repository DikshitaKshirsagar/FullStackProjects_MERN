import axios from 'axios';
import { API_URL, TOKEN_KEY } from '../utils/constants';

const normalizedBaseUrl = API_URL.endsWith('/api') ? API_URL.slice(0, -4) : API_URL;

const api = axios.create({
  baseURL: normalizedBaseUrl,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getApiError = (error) =>
  error?.response?.data?.error ||
  error?.response?.data?.message ||
  'Something went wrong. Please try again.';

export default api;
