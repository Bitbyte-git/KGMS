const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const config = require('../config/env');

const signAccessToken = (payload) =>
  jwt.sign(payload, config.jwt.accessSecret, { expiresIn: config.jwt.accessExpiresIn });

const signRefreshToken = (payload) =>
  jwt.sign(payload, config.jwt.refreshSecret, { expiresIn: config.jwt.refreshExpiresIn });

const verifyRefreshToken = (token) =>
  jwt.verify(token, config.jwt.refreshSecret);

const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

/**
 * buildTokenPayload(user)
 * Merges role.defaultPermissions with user.permissions (user overrides win).
 */
const buildTokenPayload = (user) => {
  const rolePerms = user.role?.defaultPermissions || {};
  const userOverrides = user.permissions || {};
  const merged = {};

  const modules = [
    'crm', 'quotations', 'generatorSales', 'inventory', 'service',
    'amcWarranty', 'componentLifecycle', 'finance', 'reports', 'administration',
  ];

  for (const mod of modules) {
    const base = Array.isArray(rolePerms[mod]) ? rolePerms[mod] : [];
    const overrides = Array.isArray(userOverrides[mod]) ? userOverrides[mod] : null;
    merged[mod] = overrides !== null ? overrides : base;
  }

  return {
    userId: user._id.toString(),
    email: user.email,
    role: user.role?.name || '',
    allowedEditions: user.allowedEditions || [],
    permissions: merged,
  };
};

module.exports = { signAccessToken, signRefreshToken, verifyRefreshToken, hashToken, buildTokenPayload };
