import apiClient from './client';

export const chat = ({ conversationId, message }) =>
  apiClient.post('/api/AI/chat', {
    ConversationId: conversationId ?? null,
    Message: message,
  });

export const getChatHistory = (conversationId) =>
  apiClient.get(`/api/AI/chat/history/${conversationId}`);

export const listConversations = ({ page = 1, pageSize = 20 } = {}) =>
  apiClient.get('/api/AI/conversations', { params: { page, pageSize } });

export const renameConversation = (conversationId, title) =>
  apiClient.put(`/api/AI/conversations/${conversationId}`, { Title: title });

export const deleteConversation = (conversationId) =>
  apiClient.delete(`/api/AI/conversations/${conversationId}`);

export const analyzeBeneficiaryCase = (description) =>
  apiClient.post('/api/AI/analyze-beneficiary-case', { Description: description });
