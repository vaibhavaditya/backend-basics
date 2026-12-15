import axios from 'axios';

// One axios instance for all user routes. Cookies (JWT) are sent automatically.
const api = axios.create({ baseURL: '/api/v1/users', withCredentials: true });

// Adjust these paths to match your user.routes.js
export const ENDPOINTS = {
  currentUser: '/current-user',
  logout: '/logout',
  changePassword: '/change-password',
  updateAccount: '/update-account',
  avatar: '/avatar',
  coverImage: '/cover-image',
  history: '/history',
  channel: (username) => `/c/${username}`,
  deleteUser: '/delete',
};

export const errorMessage = (err, fallback) => err.response?.data?.message || fallback;

export const toggleSubscription = (channelId) =>
  axios.post(`/api/v1/subscription/c/${channelId}`, null, { withCredentials: true });

export const toggleVideoLike = (videoId) =>
  axios.post(`/api/v1/likes/toggle/v/${videoId}`, null, { withCredentials: true });

export const toggleCommentLike = (commentId) =>
  axios.post(`/api/v1/likes/toggle/c/${commentId}`, null, { withCredentials: true });

export const getLikedVideos = () =>
  axios.get('/api/v1/likes/videos', { withCredentials: true });

export default api;