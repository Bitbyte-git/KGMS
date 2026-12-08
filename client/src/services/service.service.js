import api from './api';

export const serviceApi = {
  async getRequests(params = {}) {
    const { data } = await api.get('/services', { params });
    return data;
  },
  async getRequest(id) {
    const { data } = await api.get(`/services/${id}`);
    return data;
  },
  async verifyCoverage(generatorId) {
    const { data } = await api.get(`/services/coverage/${generatorId}`);
    return data;
  },
  async createRequest(payload) {
    const { data } = await api.post('/services', payload);
    return data;
  },
  async assignTechnician(id, payload) {
    const { data } = await api.post(`/services/${id}/assign`, payload);
    return data;
  },
  async completeService(id, payload) {
    const { data } = await api.post(`/services/${id}/complete`, payload);
    return data;
  },
  async updateStatus(id, payload) {
    const { data } = await api.patch(`/services/${id}/status`, payload);
    return data;
  },
};

export default serviceApi;
