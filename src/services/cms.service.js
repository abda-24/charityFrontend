import api from '../api/client';

const cmsService = {
  getHomeContent: async () => {
    const response = await api.get('/api/CMS/home-content');
    return response.data;
  },

  getSliders: async () => {
    const response = await api.get('/api/CMS/sliders');
    return response.data;
  },

  getPage: async (slug) => {
    const response = await api.get(`/api/CMS/pages/${slug}`);
    return response.data;
  }
};

export default cmsService;
