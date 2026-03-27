import apiClient from './client';
import * as SecureStore from 'expo-secure-store';

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  phone_number?: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export const authService = {
  async register(payload: RegisterPayload) {
    const res = await apiClient.post('/auth/register/', payload);
    await SecureStore.setItemAsync('access_token', res.data.tokens.access);
    await SecureStore.setItemAsync('refresh_token', res.data.tokens.refresh);
    return res.data;
  },

  async login(payload: LoginPayload) {
    const res = await apiClient.post('/auth/login/', payload);
    await SecureStore.setItemAsync('access_token', res.data.tokens.access);
    await SecureStore.setItemAsync('refresh_token', res.data.tokens.refresh);
    return res.data;
  },

  async logout() {
    await SecureStore.deleteItemAsync('access_token');
    await SecureStore.deleteItemAsync('refresh_token');
  },

  async getProfile() {
    const res = await apiClient.get('/auth/profile/');
    return res.data;
  },

  async isLoggedIn() {
    const token = await SecureStore.getItemAsync('access_token');
    return !!token;
  },
};
