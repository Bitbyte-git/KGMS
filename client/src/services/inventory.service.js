import api from './api';

export const inventoryService = {
  async getCategories() {
    const { data } = await api.get('/inventory/categories');
    return data;
  },
  async getWarehouses() {
    const { data } = await api.get('/inventory/warehouses');
    return data;
  },
  async getProducts(params = {}) {
    const { data } = await api.get('/inventory/products', { params });
    return data;
  },
  async getLowStock(params = {}) {
    const { data } = await api.get('/inventory/products/low-stock', { params });
    return data;
  },
  async getProduct(id) {
    const { data } = await api.get(`/inventory/products/${id}`);
    return data;
  },
  async createProduct(payload) {
    const { data } = await api.post('/inventory/products', payload);
    return data;
  },
  async updateProduct(id, payload) {
    const { data } = await api.put(`/inventory/products/${id}`, payload);
    return data;
  },
  async deleteProduct(id) {
    const { data } = await api.delete(`/inventory/products/${id}`);
    return data;
  },
  async stockInward(payload) {
    const { data } = await api.post('/inventory/stock-in', payload);
    return data;
  },
  async stockOutward(payload) {
    const { data } = await api.post('/inventory/stock-out', payload);
    return data;
  },
  async stockAdjustment(payload) {
    const { data } = await api.post('/inventory/adjustments', payload);
    return data;
  },
};

export default inventoryService;
