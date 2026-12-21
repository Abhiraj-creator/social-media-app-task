import { apiRequest } from '../../../shared/services/apiClient.js';

export const getPosts = () => apiRequest('/posts');
export const createPost = (token, values) => apiRequest('/posts', { token, method: 'POST', body: JSON.stringify(values) });
export const toggleLike = (token, postId) => apiRequest(`/posts/${postId}/like`, { token, method: 'POST' });
export const createComment = (token, postId, text) => apiRequest(`/posts/${postId}/comments`, { token, method: 'POST', body: JSON.stringify({ text }) });
