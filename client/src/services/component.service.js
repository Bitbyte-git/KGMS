import api from './api';

export const componentService = {
  async getMasters() {
    const { data } = await api.get('/components/masters');
    return data;
  },
  async getDueAlerts(params = {}) {
    const { data } = await api.get('/components/due-alerts', { params });
    return data;
  },
  async getInstalledComponents(params = {}) {
    const { data } = await api.get('/components', { params });
    return data;
  },
  async getInstalledComponent(id) {
    const { data } = await api.get(`/components/${id}`);
    return data;
  },
  async installComponent(payload) {
    const { data } = await api.post('/components', payload);
    return data;
  },
  async serviceComponent(id, payload) {
    const { data } = await api.post(`/components/${id}/service`, payload);
    return data;
  },
  async replaceComponent(id, payload) {
    const { data } = await api.post(`/components/${id}/replace`, payload);
    return data;
  },
  async markObsolete(id, payload) {
    const { data } = await api.post(`/components/${id}/obsolete`, payload);
    return data;
  },
};

export default componentService;
