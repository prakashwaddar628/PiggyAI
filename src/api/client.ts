import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Change this to your local machine's IP when testing on a device
export const BASE_URL = 'http://10.0.2.2:8000'; // Android emulator → localhost

const apiClient = axios.create({
  baseURL: `${BASE_URL}/api`,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
apiClient.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-refresh token on 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refresh = await SecureStore.getItemAsync('refresh_token');
        const res = await axios.post(`${BASE_URL}/api/auth/token/refresh/`, { refresh });
        await SecureStore.setItemAsync('access_token', res.data.access);
        original.headers.Authorization = `Bearer ${res.data.access}`;
        return apiClient(original);
      } catch {
        await SecureStore.deleteItemAsync('access_token');
        await SecureStore.deleteItemAsync('refresh_token');
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
