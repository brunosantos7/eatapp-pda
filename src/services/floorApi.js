import apiClient from './apiClient';

export async function findRestaurant(slug) {
  const response = await apiClient.get(`/api/public/slugs/${slug}`);
  return response.data;
}

export async function loadMenu(restaurantId) {
  const response = await apiClient.get(`/api/public/restaurants/${restaurantId}/menu`);
  return response.data;
}

export async function loadCurrency(restaurantId) {
  const response = await apiClient.get(`/api/public/restaurants/${restaurantId}/menu/settings`);
  return response.data?.currency || null;
}

export async function loadOrders() {
  const response = await apiClient.get('/api/orders');
  return response.data;
}

export async function updateOrderStatus(orderId, status) {
  const response = await apiClient.put(`/api/orders/${orderId}/status`, { status });
  return response.data;
}

export async function removeOrderItem(orderId, itemId, body) {
  const response = await apiClient.post(`/api/orders/${orderId}/items/${itemId}/remove`, body);
  return response.data;
}

export async function restoreOrderItem(orderId, itemId) {
  const response = await apiClient.post(`/api/orders/${orderId}/items/${itemId}/restore`);
  return response.data;
}

export async function createOrder(body) {
  const response = await apiClient.post('/api/orders', body);
  return response.data;
}

export async function loadOpenTables() {
  const response = await apiClient.get('/api/tables/open');
  return response.data;
}

export async function loadSession(sessionId) {
  const response = await apiClient.get(`/api/tables/sessions/${sessionId}`);
  return response.data;
}
