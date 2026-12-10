import axios from 'axios';

export const TOKEN_KEY = 'sonora_token';

// One shared Axios instance for every API call (JSON in, JSON out)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Unwrap { success, data, message } and normalise errors into { status, message, errors }
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const status = err.response?.status;
    let message = err.response?.data?.message;
    if (!message) {
      if (err.code === 'ECONNABORTED') message = 'The request timed out. Please try again';
      else if (!err.response) message = "Can't reach the Sonora server. Is the backend running?";
      else message = 'Something went wrong';
    }
    if (status === 401 && !err.config?.url?.startsWith('/auth/')) {
      window.dispatchEvent(new Event('sonora:unauthorized'));
    }
    return Promise.reject({ status, message, errors: err.response?.data?.errors || {} });
  }
);

export default api;
