import api from '../api';

export const createPost = (form, config) => api.post('/posts', form, config);
export const updatePost = (id, changes) => api.put(`/posts/${id}`, changes);
export const deletePost = (id) => api.delete(`/posts/${id}`);
export const updateLike = (id, liked) => liked
  ? api.post(`/posts/${id}/like`)
  : api.delete(`/posts/${id}/like`);
export const FEED_PATH = '/posts/feed';
export const REELS_PATH = '/posts/reels';
