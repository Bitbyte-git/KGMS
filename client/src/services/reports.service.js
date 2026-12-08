import api from './api';

export const reportsService = {
  async getDashboard(params = {}) {
    const { data } = await api.get('/reports/dashboard', { params });
    return data;
  },
  async getTaxSummary(params = {}) {
    const { data } = await api.get('/reports/tax-summary', { params });
    return data;
  },
};

export default reportsService;
