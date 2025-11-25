import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// Auction API
export const auctionAPI = {
  getAuctions: (params) => api.get('/auctions', { params }),
  getAuctionById: (id) => api.get(`/auctions/${id}`),
  createAuction: (data) => api.post('/auctions', data),
  updateAuction: (id, data) => api.put(`/auctions/${id}`, data),
  cancelAuction: (id) => api.delete(`/auctions/${id}`),
  getUserAuctions: () => api.get('/auctions/user/my-auctions'),
  toggleWatchlist: (id) => api.post(`/auctions/${id}/watch`),
};

// Bid API
export const bidAPI = {
  placeBid: (auctionId, data) => api.post(`/bids/auction/${auctionId}`, data),
  getAuctionBids: (auctionId, params) => api.get(`/bids/auction/${auctionId}`, { params }),
  getUserBids: () => api.get('/bids/user/my-bids'),
  getUserActiveBids: () => api.get('/bids/user/active-bids'),
};

export default api;
