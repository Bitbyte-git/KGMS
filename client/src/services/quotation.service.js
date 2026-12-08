import api from './api';

export const quotationService = {
  async getQuotations(params = {}) {
    const { data } = await api.get('/quotations', { params });
    return data;
  },
  async getQuotation(id) {
    const { data } = await api.get(`/quotations/${id}`);
    return data;
  },
  async createQuotation(payload) {
    const { data } = await api.post('/quotations', payload);
    return data;
  },
  async approveQuotation(id, payload = { decision: 'APPROVED', comments: 'Approved by Admin' }) {
    const { data } = await api.post(`/quotations/${id}/approve`, payload);
    return data;
  },
  async createRevision(id, payload) {
    const { data } = await api.post(`/quotations/${id}/revise`, payload);
    return data;
  },
  async reviseQuotation(id, payload) {
    const { data } = await api.post(`/quotations/${id}/revise`, payload);
    return data;
  },
  async recordCustomerResponse(id, payload) {
    const { data } = await api.post(`/quotations/${id}/customer-response`, payload);
    return data;
  },
};

export default quotationService;
