import api from './api';

export const amcWarrantyService = {
  async getWarranties(params = {}) {
    const { data } = await api.get('/amc-warranty/warranties', { params });
    return data;
  },
  async registerWarranty(payload) {
    const { data } = await api.post('/amc-warranty/warranties', payload);
    return data;
  },
  async getContracts(params = {}) {
    const { data } = await api.get('/amc-warranty/contracts', { params });
    return data;
  },
  async getUpcomingRenewals(params = {}) {
    const { data } = await api.get('/amc-warranty/contracts/upcoming-renewals', { params });
    return data;
  },
  async getContract(id) {
    const { data } = await api.get(`/amc-warranty/contracts/${id}`);
    return data;
  },
  async createContract(payload) {
    const { data } = await api.post('/amc-warranty/contracts', payload);
    return data;
  },
  async renewContract(id, payload) {
    const { data } = await api.post(`/amc-warranty/contracts/${id}/renew`, payload);
    return data;
  },
};

export default amcWarrantyService;
