import api from '../api/client';

const unwrap = (res) => res.data;

const donationService = {
  getHistory: () => api.get('/api/Donations/my-history').then(unwrap),
  create: (payload) => api.post('/api/Donations', payload).then(unwrap),
  getCampaignDonations: (campaignId) =>
    api.get(`/api/Donations/campaign/${campaignId}`).then(unwrap),
};

export default donationService;
