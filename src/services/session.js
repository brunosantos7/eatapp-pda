const PREFIX = 'eatapp.pda.';

const read = (key) => localStorage.getItem(PREFIX + key);

export const getSession = () => {
  const accessToken = read('accessToken');
  if (!accessToken) return null;
  return {
    accessToken,
    refreshToken: read('refreshToken'),
    userId: read('userId'),
    restaurantId: read('restaurantId'),
    role: read('role'),
  };
};

export const storeSession = (data) => {
  if (!data?.accessToken) return;
  localStorage.setItem(PREFIX + 'accessToken', data.accessToken);
  localStorage.setItem(PREFIX + 'refreshToken', data.refreshToken || '');
  localStorage.setItem(PREFIX + 'userId', String(data.userId ?? ''));
  localStorage.setItem(PREFIX + 'restaurantId', String(data.restaurantId ?? ''));
  localStorage.setItem(PREFIX + 'role', data.role || '');
};

export const clearSession = () => {
  ['accessToken', 'refreshToken', 'userId', 'restaurantId', 'role'].forEach((key) => {
    localStorage.removeItem(PREFIX + key);
  });
};
