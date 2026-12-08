const adminService = require('./admin.service');
const { success } = require('../../utils/response');

class AdminController {
  async getUsers(req, res, next) {
    try {
      const result = await adminService.listUsers(req.query);
      return success(res, result.items, 'Users retrieved', result.meta);
    } catch (err) {
      next(err);
    }
  }

  async getUser(req, res, next) {
    try {
      const result = await adminService.getUserById(req.params.id);
      return success(res, result, 'User retrieved');
    } catch (err) {
      next(err);
    }
  }

  async createUser(req, res, next) {
    try {
      const result = await adminService.createUser(req.body, req.user.userId);
      return success(res, result, 'User created successfully', null, 201);
    } catch (err) {
      next(err);
    }
  }

  async updateUser(req, res, next) {
    try {
      const result = await adminService.updateUser(req.params.id, req.body, req.user.userId);
      return success(res, result, 'User updated successfully');
    } catch (err) {
      next(err);
    }
  }

  async deleteUser(req, res, next) {
    try {
      await adminService.deleteUser(req.params.id, req.user.userId);
      return success(res, null, 'User deactivated');
    } catch (err) {
      next(err);
    }
  }

  async resetUserPassword(req, res, next) {
    try {
      const result = await adminService.resetUserPassword(
        req.params.id,
        req.body.newPassword,
        req.user.userId
      );
      return success(res, result, 'User password reset successfully');
    } catch (err) {
      next(err);
    }
  }

  async getRoles(req, res, next) {
    try {
      const result = await adminService.listRoles();
      return success(res, result, 'Roles retrieved');
    } catch (err) {
      next(err);
    }
  }

  async getDepartments(req, res, next) {
    try {
      const result = await adminService.listDepartments();
      return success(res, result, 'Departments retrieved');
    } catch (err) {
      next(err);
    }
  }

  async getSettings(req, res, next) {
    try {
      const result = await adminService.listSettings();
      return success(res, result, 'System settings retrieved');
    } catch (err) {
      next(err);
    }
  }

  async updateSetting(req, res, next) {
    try {
      const { key, value } = req.body;
      const result = await adminService.updateSetting(key, value, req.user.userId);
      return success(res, result, 'System setting updated');
    } catch (err) {
      next(err);
    }
  }

  async getAuditLogs(req, res, next) {
    try {
      const result = await adminService.listAuditLogs(req.query);
      return success(res, result.items, 'Audit logs retrieved', result.meta);
    } catch (err) {
      next(err);
    }
  }

  async getNotifications(req, res, next) {
    try {
      const result = await adminService.listNotifications(req.user.userId, req.query);
      return success(res, result, 'Notifications retrieved');
    } catch (err) {
      next(err);
    }
  }

  async markNotificationRead(req, res, next) {
    try {
      const result = await adminService.markNotificationRead(req.params.id, req.user.userId);
      return success(res, result, 'Notification marked as read');
    } catch (err) {
      next(err);
    }
  }

  async getSessions(req, res, next) {
    try {
      const result = await adminService.listSessions();
      return success(res, result, 'Active sessions retrieved');
    } catch (err) {
      next(err);
    }
  }

  async revokeSession(req, res, next) {
    try {
      const result = await adminService.revokeSession(req.params.id, req.user.userId);
      return success(res, result, 'Session revoked');
    } catch (err) {
      next(err);
    }
  }

  async getHealth(req, res, next) {
    try {
      const result = await adminService.getSystemHealth();
      return success(res, result, 'System health retrieved');
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new AdminController();

