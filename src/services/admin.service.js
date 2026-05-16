import api from '../api/client';

const unwrap = (res) => res.data;

const adminService = {
  // --- AdminDashboard controller ---
  getDashboardStats: () => api.get('/api/Admin/dashboard-stats').then(unwrap),
  getAnalytics: () => api.get('/api/Admin/analytics').then(unwrap),

  // --- Admin controller ---
  getDashboard: () => api.get('/api/Admin/dashboard').then(unwrap),
  getStatistics: () => api.get('/api/Admin/statistics').then(unwrap),
  getUsers: (params) => api.get('/api/Admin/users', { params }).then(unwrap),
  getCampaigns: (params) =>
    api.get('/api/Admin/campaigns', { params }).then(unwrap),
  toggleCampaignStatus: (id) =>
    api.put(`/api/Admin/campaigns/${id}/toggle-status`).then(unwrap),
  getBeneficiaryRequests: (params) =>
    api.get('/api/Admin/beneficiary-requests', { params }).then(unwrap),
  approveRequest: (id, payload) =>
    api.put(`/api/Admin/requests/${id}/approve`, payload).then(unwrap),
  rejectRequest: (id, reason) =>
    api.put(`/api/Admin/requests/${id}/reject`, { reason }).then(unwrap),

  // --- AdminBeneficiaries controller ---
  beneficiaries: {
    list: (params) =>
      api.get('/api/Admin/Beneficiaries', { params }).then(unwrap),
    getById: (id) => api.get(`/api/Admin/Beneficiaries/${id}`).then(unwrap),
    remove: (id) => api.delete(`/api/Admin/Beneficiaries/${id}`).then(unwrap),
    approve: (id) =>
      api.post(`/api/Admin/Beneficiaries/${id}/approve`).then(unwrap),
    reject: (id, reason) =>
      api
        .post(`/api/Admin/Beneficiaries/${id}/reject`, { reason })
        .then(unwrap),
    requestDocuments: (id, payload) =>
      api
        .post(`/api/Admin/Beneficiaries/${id}/request-documents`, payload)
        .then(unwrap),
    createCampaign: (id, payload) =>
      api
        .post(`/api/Admin/Beneficiaries/${id}/create-campaign`, payload)
        .then(unwrap),
  },

  // --- AdminCampaigns controller ---
  campaigns: {
    approve: (id) =>
      api.post(`/api/Admin/Campaigns/${id}/approve`).then(unwrap),
    reject: (id, reason) =>
      api.post(`/api/Admin/Campaigns/${id}/reject`, { reason }).then(unwrap),
    verify: (id) => api.post(`/api/Admin/Campaigns/${id}/verify`).then(unwrap),
    feature: (id) =>
      api.post(`/api/Admin/Campaigns/${id}/feature`).then(unwrap),
    updateStatus: (id, status) =>
      api.put(`/api/Admin/Campaigns/${id}/status`, { status }).then(unwrap),
    remove: (id) => api.delete(`/api/Admin/Campaigns/${id}`).then(unwrap),
  },

  // --- AdminUsers controller ---
  users: {
    list: (params) => api.get('/api/Admin/Users', { params }).then(unwrap),
    changeRole: (payload) =>
      api.post('/api/Admin/Users/change-role', payload).then(unwrap),
    toggleStatus: (payload) =>
      api.post('/api/Admin/Users/toggle-status', payload).then(unwrap),
    getLogs: (userId) =>
      api.get(`/api/Admin/Users/logs/${userId}`).then(unwrap),
  },

  // --- AdminFinancials controller ---
  financials: {
    refund: (transactionId) =>
      api.post(`/api/Admin/Financials/refund/${transactionId}`).then(unwrap),
  },

  // Provision a new Organization-actor account (no email OTP step).
  createOrganization: (formData) =>
    api
      .post('/api/admin/organizations', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then(unwrap),
};

export default adminService;
