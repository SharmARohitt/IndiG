import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Artwork APIs
export const artworkAPI = {
  getAll: (params) => api.get('/artworks', { params }),
  getById: (id) => api.get(`/artworks/${id}`),
  create: (formData) => api.post('/artworks', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  update: (id, data) => api.put(`/artworks/${id}`, data),
  delete: (id) => api.delete(`/artworks/${id}`),
  mint: (id, data) => api.post(`/artworks/${id}/mint`, data),
  list: (id, data) => api.post(`/artworks/${id}/list`, data),
  getTrending: (limit) => api.get('/artworks/trending', { params: { limit } }),
  getByTribe: (tribe) => api.get(`/artworks/tribe/${tribe}`),
  getByRegion: (region) => api.get(`/artworks/region/${region}`),
  recordEngagement: (id, type) => api.post(`/artworks/${id}/engage/${type}`),
};

// Artist APIs
export const artistAPI = {
  getAll: () => api.get('/artists'),
  getByAddress: (address) => api.get(`/artists/${address}`),
  create: (data) => api.post('/artists', data),
  update: (address, data) => api.put(`/artists/${address}`, data),
};

// Blockchain APIs
export const blockchainAPI = {
  getTransaction: (txid) => api.get(`/blockchain/transaction/${txid}`),
  getTokenMetadata: (tokenId) => api.get(`/blockchain/token/${tokenId}`),
  getEarnings: (address) => api.get(`/blockchain/earnings/${address}`),
};

// DAO APIs
export const daoAPI = {
  getProposals: () => api.get('/dao/proposals'),
  getProposal: (id) => api.get(`/dao/proposals/${id}`),
  createProposal: (data) => api.post('/dao/proposals', data),
  vote: (id, data) => api.post(`/dao/proposals/${id}/vote`, data),
  getTreasury: () => api.get('/dao/treasury'),
};

// AI APIs
export const aiAPI = {
  generateStory: (data) => api.post('/ai/generate-story', data),
  analyzeImage: (data) => api.post('/ai/analyze-image', data),
  extractTags: (data) => api.post('/ai/extract-tags', data),
};

// Marketplace APIs
export const marketplaceAPI = {
  getListings: (params) => api.get('/marketplace/listings', { params }),
  purchase: (tokenId, data) => api.post(`/marketplace/purchase/${tokenId}`, data),
  getSalesHistory: (tokenId) => api.get(`/marketplace/sales-history/${tokenId}`),
};

// Evolution APIs
export const evolutionAPI = {
  getStatus: (tokenId) => api.get(`/evolution/${tokenId}`),
  recordEngagement: (tokenId, data) => api.post(`/evolution/${tokenId}/engage`, data),
  getNextLevel: (tokenId) => api.get(`/evolution/${tokenId}/next-level`),
};

export default api;
