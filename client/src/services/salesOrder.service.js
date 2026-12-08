import api from './api';

export const salesOrderService = {
  async getOrders(params = {}) {
    const { data } = await api.get('/sales-orders/orders', { params });
    return data;
  },
  async getOrder(id) {
    const { data } = await api.get(`/sales-orders/orders/${id}`);
    return data;
  },
  async convertFromQuotation(payload) {
    const { data } = await api.post('/sales-orders/orders/convert', payload);
    return data;
  },
  async allocateGenerator(orderId, payload) {
    const { data } = await api.post(`/sales-orders/orders/${orderId}/allocate`, payload);
    return data;
  },
  async updateDelivery(orderId, payload) {
    const { data } = await api.post(`/sales-orders/orders/${orderId}/delivery`, payload);
    return data;
  },
  async completeCommissioning(orderId, payload) {
    const { data } = await api.post(`/sales-orders/orders/${orderId}/commissioning`, payload);
    return data;
  },
  async confirmHandover(orderId, payload) {
    const { data } = await api.post(`/sales-orders/orders/${orderId}/handover`, payload);
    return data;
  },
  async getGenerators(params = {}) {
    const { data } = await api.get('/sales-orders/generators', { params });
    return data;
  },
  async getGenerator(id) {
    const { data } = await api.get(`/sales-orders/generators/${id}`);
    return data;
  },
};

export default salesOrderService;
