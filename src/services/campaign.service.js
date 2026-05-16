import api from '../api/client';

const unwrap = (res) => res.data;

const multipart = { headers: { 'Content-Type': 'multipart/form-data' } };

const campaignService = {
  getAll: (params) => api.get('/api/Campaigns', { params }).then(unwrap),
  getById: (id) => api.get(`/api/Campaigns/${id}`).then(unwrap),
  search: (query) =>
    api.get('/api/Campaigns/search', { params: { query } }).then(unwrap),

  create: (payload) => api.post('/api/Campaigns', payload).then(unwrap),
  update: (id, payload) =>
    api.put(`/api/Campaigns/${id}`, payload).then(unwrap),
  remove: (id) => api.delete(`/api/Campaigns/${id}`).then(unwrap),

  getComments: (id) =>
    api.get(`/api/Campaigns/${id}/comments`).then(unwrap),
  postComment: (id, payload) =>
    api.post(`/api/Campaigns/${id}/comments`, payload).then(unwrap),

  getDonationHistory: (id) =>
    api.get(`/api/Campaigns/${id}/donation-history`).then(unwrap),
  donate: (id, payload) =>
    api.post(`/api/Campaigns/${id}/donate`, payload).then(unwrap),

  uploadCover: (id, formData) =>
    api
      .post(`/api/Campaigns/${id}/upload-cover`, formData, multipart)
      .then(unwrap),
};

export default campaignService;
