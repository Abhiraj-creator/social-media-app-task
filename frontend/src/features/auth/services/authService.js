import { apiRequest } from '../../../shared/services/apiClient.js';

export const signUp = values => apiRequest('/auth/signup', { method: 'POST', body: JSON.stringify(values) });
export const logIn = values => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(values) });
export const getCurrentUser = token => apiRequest('/auth/me', { token });
