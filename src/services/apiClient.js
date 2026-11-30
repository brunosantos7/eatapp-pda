import axios from 'axios';
import { apiBaseUrl } from './devHost';
import { clearSession, getSession, storeSession } from './session';

const apiClient = axios.create({
  baseURL: apiBaseUrl(),
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const session = getSession();
  if (session?.accessToken) {
    config.headers.Authorization = `Bearer ${session.accessToken}`;
  }
  return config;
});

let refreshPromise = null;

const refreshSession = () => {
  const session = getSession();
  if (!session?.refreshToken) return Promise.reject(new Error('Sessão expirada'));
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${apiBaseUrl()}/api/auth/refresh`, { refreshToken: session.refreshToken })
      .then((response) => {
        storeSession(response.data);
        return response.data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const original = error.config || {};
    const url = original.url || '';
    if (status === 401 && !original._retry && !url.includes('/api/auth/')) {
      original._retry = true;
      try {
        const session = await refreshSession();
        original.headers = original.headers || {};
        original.headers.Authorization = `Bearer ${session.accessToken}`;
        return apiClient(original);
      } catch (refreshError) {
        clearSession();
        window.location.assign('/');
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  },
);

export default apiClient;
