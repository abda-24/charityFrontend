
import api from '../api/client';

const beneficiaryService = {
  applySupport: async (formData) => {
    const response = await api.post(
      '/api/Beneficiary/apply-support',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    return response.data;
  },

  getMyRequests: async () => {
    const response = await api.get(
      '/api/Beneficiary/my-requests'
    );

    return response.data;
  },

  getRequestById: async (id) => {
    const response = await api.get(
      `/api/Beneficiary/requests/${id}`
    );

    return response.data;
  },

  updateRequest: async (id, data) => {
    const response = await api.put(
      `/api/Beneficiary/requests/${id}`,
      data
    );

    return response.data;
  },

  // Beneficiary acknowledges admin's "more info required" — moves the request
  // back to Pending so the admin queue picks it up again.
  acknowledgeMoreInfo: async (id) => {
    const response = await api.put(
      `/api/Beneficiary/requests/${id}/acknowledge`
    );
    return response.data;
  },

  getDashboard: async () => {
    const response = await api.get(
      '/api/Beneficiary/dashboard'
    );

    return response.data;
  },

  getProfile: async () => {
    const response = await api.get(
      '/api/Beneficiary/profile'
    );

    return response.data;
  },

  updateProfile: async (data) => {
    const response = await api.put(
      '/api/Beneficiary/profile',
      data
    );

    return response.data;
  },

  analyzeCase: async (requestId) => {
    const response = await api.post(
      `/api/Beneficiary/analyze-case/${requestId}`
    );

    return response.data;
  },
};

export default beneficiaryService;

