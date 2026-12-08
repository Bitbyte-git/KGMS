import api from './api';

export const adminService = {
  async getUsers(params = {}) {
    const { data } = await api.get('/admin/users', { params });
    return data;
  },
  async createUser(payload) {
    const { data } = await api.post('/admin/users', payload);
    return data;
  },
  async updateUser(id, payload) {
    const { data } = await api.put(`/admin/users/${id}`, payload);
    return data;
  },
  async deleteUser(id) {
    const { data } = await api.delete(`/admin/users/${id}`);
    return data;
  },
  async resetUserPassword(id, newPassword) {
    const { data } = await api.post(`/admin/users/${id}/reset-password`, { newPassword });
    return data;
  },
  async getRoles() {
    const { data } = await api.get('/admin/roles');
    return data;
  },
  async getDepartments() {
    const { data } = await api.get('/admin/departments');
    return data;
  },
  async getSettings() {
    const { data } = await api.get('/admin/settings');
    return data;
  },
  async updateSetting(key, value) {
    const { data } = await api.post('/admin/settings', { key, value });
    return data;
  },
  async getAuditLogs(params = {}) {
    const { data } = await api.get('/admin/audit-logs', { params });
    return data;
  },
  async getSessions() {
    const { data } = await api.get('/admin/sessions');
    return data;
  },
  async revokeSession(id) {
    const { data } = await api.delete(`/admin/sessions/${id}`);
    return data;
  },
  async getHealth() {
    const { data } = await api.get('/admin/health');
    return data;
  },
};

export default adminService;
