import axios from 'axios';
import { Platform } from 'react-native';

// Machine local IP address for physical device / emulator backend routing
const BASE_URL = Platform.OS === 'web'
  ? 'http://localhost:5000/api'
  : 'http://10.133.184.244:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Set default auth token (can be overridden dynamically later)
api.defaults.headers.common['Authorization'] = 'Bearer mock_worker_rajesh_token';

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

export default api;
