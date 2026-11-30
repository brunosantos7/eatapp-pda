import apiClient from './apiClient';
import { clearSession, storeSession } from './session';

export async function login(email, password) {
  const response = await apiClient.post('/api/auth/login', { email, password });
  return response.data;
}

export function keepSession(data) {
  storeSession(data);
}

export async function logout() {
  const refreshToken = localStorage.getItem('eatapp.pda.refreshToken');
  try {
    if (refreshToken) {
      await apiClient.post('/api/auth/logout', { refreshToken });
    }
  } finally {
    clearSession();
  }
}
