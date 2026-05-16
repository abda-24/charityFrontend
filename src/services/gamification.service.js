import api from '../api/client';

const gamificationService = {
  getMyStats: async () => {
    const response = await api.get('/api/Gamification/my-stats');
    return response.data;
  },
  getMyBadges: async () => {
    const response = await api.get('/api/Gamification/my-badges');
    return response.data;
  },
  getLeaderboard: async () => {
    const response = await api.get('/api/Gamification/leaderboard');
    return response.data;
  }
};

export default gamificationService;
