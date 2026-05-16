import api from '../api/client';

const volunteeringService = {
  // Get all volunteering opportunities
  getAll: async () => {
    const response = await api.get('/api/Volunteering');
    return response.data;
  },

  // Get volunteering by ID
  getById: async (id) => {
    const response = await api.get(`/api/Volunteering/${id}`);
    return response.data;
  },

  // Apply for volunteering
  apply: async (id) => {
    const response = await api.post(`/api/Volunteering/${id}/apply`);
    return response.data;
  },

  // Cancel volunteering application
  cancel: async (id) => {
    const response = await api.delete(`/api/Volunteering/${id}/cancel`);
    return response.data;
  },

  // Get certificates
  getCertificates: async () => {
    const response = await api.get('/api/Volunteering/certificates');
    return response.data;
  },

  // Get the logged-in user's volunteering applications (with opportunity details)
  getMyApplications: async () => {
    const response = await api.get('/api/Volunteering/my-applications');
    return response.data;
  },

  // Admin-only: top N most active volunteers
  getTopVolunteers: async (top = 10) => {
    const response = await api.get('/api/Volunteering/top-volunteers', { params: { top } });
    return response.data;
  },

  // Admin-only: grant a custom certificate to a specific volunteer
  grantCertificate: async (payload) => {
    const response = await api.post('/api/Volunteering/grant-certificate', payload);
    return response.data;
  },

  // Get hours tracker
  getHoursTracker: async () => {
    const response = await api.get('/api/Volunteering/hours-tracker');
    return response.data;
  },

  // Create volunteering
  create: async (formData) => {
    const response = await api.post(
      '/api/Volunteering',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    return response.data;
  },

  // Update volunteering
  update: async (id, formData) => {
    const response = await api.put(
      `/api/Volunteering/${id}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    return response.data;
  },
};

export default volunteeringService;