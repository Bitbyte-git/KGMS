import api from './api';

export const financeService = {
  async exportInvoices(params = {}) {
    const response = await api.get('/finance/invoices/export', { params, responseType: 'blob' });
    const url = window.URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kgms-invoices.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
  async getInvoices(params = {}) {
    const { data } = await api.get('/finance/invoices', { params });
    return data;
  },
  async getReceivables(params = {}) {
    const { data } = await api.get('/finance/receivables', { params });
    return data;
  },
  async syncBilling(payload = {}) {
    const { data } = await api.post('/finance/sync', payload);
    return data;
  },
  async createInvoice(payload) {
    const { data } = await api.post('/finance/invoices', payload);
    return data;
  },
  async recordPayment(invoiceId, payload) {
    const { data } = await api.post(`/finance/invoices/${invoiceId}/payments`, payload);
    return data;
  },
};

export default financeService;
