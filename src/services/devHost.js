const devHost = () => (typeof window !== 'undefined' && window.location.hostname) || 'localhost';

export const apiBaseUrl = () => import.meta.env.REACT_APP_API_BASE_URL || `http://${devHost()}:8080`;
