export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const API_BASE_URL = API_URL.replace(/\/api$/, '');
export const getApiUrl = (path = '') => `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
export const CONTACT_CATEGORIES = ['Family', 'Friends', 'Office', 'College', 'Emergency'];
export const TOKEN_KEY = 'contact_management_token';
export const USER_KEY = 'contact_management_user';
