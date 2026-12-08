import api from './api';

export const crmService = {
  // Customers
  async getCustomers(params = {}) {
    const { data } = await api.get('/crm/customers', { params });
    return data;
  },

  async getCustomer(id) {
    const { data } = await api.get(`/crm/customers/${id}`);
    return data;
  },

  async createCustomer(payload) {
    const { data } = await api.post('/crm/customers', payload);
    return data;
  },

  async updateCustomer(id, payload) {
    const { data } = await api.put(`/crm/customers/${id}`, payload);
    return data;
  },

  async deleteCustomer(id) {
    const { data } = await api.delete(`/crm/customers/${id}`);
    return data;
  },

  // Enquiries
  async getEnquiries(params = {}) {
    const { data } = await api.get('/crm/enquiries', { params });
    return data;
  },

  async getEnquiry(id) {
    const { data } = await api.get(`/crm/enquiries/${id}`);
    return data;
  },

  async createEnquiry(payload) {
    const { data } = await api.post('/crm/enquiries', payload);
    return data;
  },

  async updateEnquiryStatus(id, status, notes = '') {
    const { data } = await api.patch(`/crm/enquiries/${id}/status`, { status, notes });
    return data;
  },
  async decideEnquiry(id, payload) {
    const { data } = await api.post(`/crm/enquiries/${id}/decision`, payload);
    return data;
  },

  // Interactions
  async addInteraction(customerId, payload) {
    const { data } = await api.post(`/crm/customers/${customerId}/interactions`, payload);
    return data;
  },

  // Follow-ups
  async addFollowUp(customerId, payload) {
    const { data } = await api.post(`/crm/customers/${customerId}/follow-ups`, payload);
    return data;
  },
};

export default crmService;
