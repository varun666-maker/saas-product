import axios from 'axios';
import { mockResponses } from './mockData';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor
api.interceptors.response.use(
  (response) => {
    const data = response.data;
    const url = response.config?.url?.split('?')[0];
    const mock = mockResponses[url];
    const collectionKey = ['workers', 'customers', 'jobs', 'disputes', 'suppliers', 'payments', 'feedback', 'activities']
      .find((key) => Array.isArray(data?.[key]));

    if (mock && response.config?.method === 'get' && collectionKey && data[collectionKey].length === 0) {
      console.info(`Using admin demo data for empty ${url} response`);
      return mock;
    }
    if (mock && response.config?.method === 'get' && url === '/admin/stats' && data.stats &&
      data.stats.activeWorkers === 0 && data.stats.totalCustomers === 0 && data.stats.jobsToday === 0) {
      console.info('Using admin demo data for empty dashboard metrics');
      return mock;
    }
    return data;
  },
  (error) => {
    // The backend error middleware nests its message under `error.message`,
    // while route validation errors use `message` directly. Normalize both so
    // the admin screens can show the actual reason for a failed request.
    const data = error.response?.data;
    if (data && !data.message && data.error?.message) {
      data.message = data.error.message;
    }
    const mock = mockResponses[error.config?.url?.split('?')[0]];
    if (mock && error.config?.method === 'get') {
      console.warn(`Using admin demo data for ${error.config.url}`);
      return Promise.resolve(mock);
    }
    return Promise.reject(error);
  }
);

export default api;
