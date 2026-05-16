import api from '../api/client';

const unwrap = (res) => res.data;

const aiService = {
  analyzeBeneficiaryCase: (payload) =>
    api.post('/api/AI/analyze-beneficiary-case', payload).then(unwrap),
  chat: (payload) => api.post('/api/AI/chat', payload).then(unwrap),
  getChatHistory: (conversationId) =>
    api.get(`/api/AI/chat/history/${conversationId}`).then(unwrap),
};

export default aiService;
