const express = require('express');
const router = express.Router();
const adminController = require('./admin.controller');
const { verifyAccessToken } = require('../../middlewares/auth.middleware');
const { checkPermission } = require('../../middlewares/rbac.middleware');
const { validate } = require('../../middlewares/validate.middleware');
const {
  userCreateSchema,
  userUpdateSchema,
  systemSettingSchema,
} = require('./admin.validation');

router.use(verifyAccessToken);

// ── Notifications (any authenticated user can fetch their notifications) ──
router.get('/notifications', adminController.getNotifications);
router.put('/notifications/:id/read', adminController.markNotificationRead);

// ── Users ──
router.get(
  '/users',
  checkPermission('administration', 'view'),
  adminController.getUsers
);

router.get(
  '/users/:id',
  checkPermission('administration', 'view'),
  adminController.getUser
);

router.post(
  '/users',
  checkPermission('administration', 'create'),
  validate(userCreateSchema),
  adminController.createUser
);

router.put(
  '/users/:id',
  checkPermission('administration', 'edit'),
  validate(userUpdateSchema),
  adminController.updateUser
);

router.delete(
  '/users/:id',
  checkPermission('administration', 'delete'),
  adminController.deleteUser
);

router.post(
  '/users/:id/reset-password',
  checkPermission('administration', 'edit'),
  adminController.resetUserPassword
);

// ── Roles & Departments ──
router.get('/roles', checkPermission('administration', 'view'), adminController.getRoles);
router.get('/departments', checkPermission('administration', 'view'), adminController.getDepartments);

// ── System Settings ──
router.get('/settings', checkPermission('administration', 'view'), adminController.getSettings);
router.post(
  '/settings',
  checkPermission('administration', 'configure'),
  validate(systemSettingSchema),
  adminController.updateSetting
);

// ── Audit Logs ──
router.get('/audit-logs', checkPermission('administration', 'view'), adminController.getAuditLogs);

// ── Sessions & System Health (CWB v3.2) ──
router.get('/sessions', checkPermission('administration', 'view'), adminController.getSessions);
router.delete('/sessions/:id', checkPermission('administration', 'configure'), adminController.revokeSession);
router.get('/health', checkPermission('administration', 'view'), adminController.getHealth);

module.exports = router;

