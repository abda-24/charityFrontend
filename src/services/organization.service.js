import api from '../api/client';

// Mirrors beneficiary.service.js but targets the Organization controller.
// Both actors submit the same SupportRequest shape under the hood.
const organizationService = {
  applyCampaign: async (formData) => {
    const response = await api.post(
      '/api/Organization/apply',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return response.data;
  },

  getMyRequests: async () => {
    const response = await api.get('/api/Organization/my-requests');
    return response.data;
  },

  getRequestById: async (id) => {
    const response = await api.get(`/api/Organization/requests/${id}`);
    return response.data;
  },

  updateRequest: async (id, data) => {
    const response = await api.put(`/api/Organization/requests/${id}`, data);
    return response.data;
  },

  acknowledgeMoreInfo: async (id) => {
    const response = await api.put(
      `/api/Organization/requests/${id}/acknowledge`,
    );
    return response.data;
  },

  getDashboard: async () => {
    const response = await api.get('/api/Organization/dashboard');
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/api/Organization/profile');
    return response.data;
  },
};

export default organizationService;
