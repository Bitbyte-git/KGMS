const User = require('../users/user.model');
const Role = require('../users/role.model');
const Department = require('../users/department.model');
const SystemSetting = require('../users/systemSetting.model');
const AuditLog = require('../users/auditLog.model');
const Notification = require('../users/notification.model');
const Session = require('../users/session.model');
const mongoose = require('mongoose');
const { hashPassword } = require('../../utils/passwordHelpers');
const { buildPaginationOptions, buildPaginationMeta } = require('../../utils/pagination');

class AdminService {
  // ── Users ──
  async listUsers(query = {}) {
    const { page, limit, skip, sort } = buildPaginationOptions(query);
    const filter = { isDeleted: false };

    if (query.role) filter.role = query.role;
    if (query.department) filter.department = query.department;
    if (query.isActive !== undefined) filter.isActive = query.isActive === 'true';

    if (query.search) {
      const term = query.search.trim();
      filter.$or = [
        { firstName: new RegExp(term, 'i') },
        { lastName: new RegExp(term, 'i') },
        { email: new RegExp(term, 'i') },
      ];
    }

    const [items, total] = await Promise.all([
      User.find(filter)
        .populate('role', 'name description isSystemRole')
        .populate('department', 'name code')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    return {
      items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  async getUserById(id) {
    const user = await User.findOne({ _id: id, isDeleted: false })
      .populate('role')
      .populate('department')
      .lean();

    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }

    return user;
  }

  async createUser(data, creatorId) {
    const existing = await User.findOne({ email: data.email.toLowerCase() });
    if (existing) {
      const err = new Error(`User with email ${data.email} already exists`);
      err.statusCode = 409;
      throw err;
    }

    const passwordHash = await hashPassword(data.password);
    const user = new User({
      ...data,
      passwordHash,
      createdBy: creatorId,
      updatedBy: creatorId,
    });

    await user.save();

    await AuditLog.create({
      actor: creatorId,
      action: 'CREATE',
      module: 'administration',
      entityType: 'User',
      entityId: user._id,
      newValue: { email: user.email, role: user.role },
    });

    return user;
  }

  async updateUser(id, data, modifierId) {
    const user = await User.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { ...data, updatedBy: modifierId },
      { new: true, runValidators: true }
    )
      .populate('role')
      .populate('department');

    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }

    await AuditLog.create({
      actor: modifierId,
      action: 'UPDATE',
      module: 'administration',
      entityType: 'User',
      entityId: user._id,
      newValue: data,
    });

    return user;
  }

  async resetUserPassword(id, newPassword, actorId) {
    if (!newPassword || String(newPassword).length < 8) {
      const err = new Error('New password must be at least 8 characters');
      err.statusCode = 400;
      throw err;
    }
    const passwordHash = await hashPassword(String(newPassword));
    const user = await User.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { passwordHash, updatedBy: actorId },
      { new: true }
    );
    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }
    await AuditLog.create({
      actor: actorId,
      action: 'PASSWORD_RESET',
      module: 'administration',
      entityType: 'User',
      entityId: user._id,
      newValue: { email: user.email },
    });
    return { _id: user._id, email: user.email };
  }

  async deleteUser(id, modifierId) {
    const user = await User.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { isDeleted: true, isActive: false, updatedBy: modifierId },
      { new: true }
    );

    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }

    await AuditLog.create({
      actor: modifierId,
      action: 'DELETE',
      module: 'administration',
      entityType: 'User',
      entityId: user._id,
    });

    return { success: true };
  }

  // ── Roles & Departments ──
  async listRoles() {
    return Role.find().sort({ name: 1 }).lean();
  }

  async listDepartments() {
    return Department.find({ isActive: true }).sort({ name: 1 }).lean();
  }

  // ── System Settings ──
  async listSettings() {
    return SystemSetting.find().sort({ key: 1 }).lean();
  }

  async updateSetting(key, value, modifierId) {
    const existing = await SystemSetting.findOne({ key }).lean();
    const setting = await SystemSetting.findOneAndUpdate(
      { key },
      { value, updatedBy: modifierId },
      { new: true, upsert: true }
    );
    await AuditLog.create({
      actor: modifierId,
      action: 'UPDATE',
      module: 'administration',
      entityType: 'SystemSetting',
      entityId: setting._id,
      oldValue: existing?.value,
      newValue: value,
    }).catch(() => {});
    return setting;
  }

  // ── Active Sessions (CWB v3.2) ──
  async listSessions() {
    return Session.find({ isRevoked: { $ne: true }, expiresAt: { $gt: new Date() } })
      .populate('user', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
  }

  async revokeSession(sessionId, actorId) {
    const session = await Session.findByIdAndUpdate(
      sessionId,
      { isRevoked: true, revokedAt: new Date() },
      { new: true }
    );
    if (session) {
      await AuditLog.create({
        actor: actorId,
        action: 'REVOKE_SESSION',
        module: 'administration',
        entityType: 'Session',
        entityId: session._id,
      }).catch(() => {});
    }
    return session;
  }

  // ── System Health (CWB v3.2) ──
  async getSystemHealth() {
    const dbState = mongoose.connection.readyState === 1 ? 'CONNECTED' : 'DISCONNECTED';
    const [userCount, auditCount] = await Promise.all([
      User.countDocuments({ isDeleted: false }),
      AuditLog.countDocuments(),
    ]);
    return {
      status: dbState === 'CONNECTED' ? 'HEALTHY' : 'DEGRADED',
      database: dbState,
      uptimeSeconds: Math.floor(process.uptime()),
      checkedAt: new Date().toISOString(),
      metrics: { activeUsers: userCount, auditEvents: auditCount },
    };
  }

  // ── Audit Logs ──
  async listAuditLogs(query = {}) {
    const { page, limit, skip, sort } = buildPaginationOptions(query);
    const filter = {};

    if (query.module) filter.module = query.module;
    if (query.action) filter.action = query.action;

    const [items, total] = await Promise.all([
      AuditLog.find(filter)
        .populate('actor', 'firstName lastName email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      AuditLog.countDocuments(filter),
    ]);

    return {
      items,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  // ── Notifications ──
  async listNotifications(userId, query = {}) {
    const filter = {
      $or: [{ recipient: userId }, { recipientRole: { $exists: true } }],
    };
    if (query.isRead !== undefined) filter.isRead = query.isRead === 'true';

    return Notification.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(query.limit, 10) || 20)
      .lean();
  }

  async markNotificationRead(id, userId) {
    return Notification.findByIdAndUpdate(
      id,
      { isRead: true, readAt: new Date() },
      { new: true }
    );
  }
}

module.exports = new AdminService();

