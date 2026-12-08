const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { error } = require('../utils/response');

const verifyAccessToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return error(res, 'Access token missing', 401, [], 'AUTH_MISSING_TOKEN');
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, config.jwt.accessSecret);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return error(res, 'Access token expired', 401, [], 'AUTH_TOKEN_EXPIRED');
    }
    return error(res, 'Invalid access token', 401, [], 'AUTH_TOKEN_INVALID');
  }
};

/**
 * CWB v3.2: Single ADMIN role authorization middleware.
 * Validates authenticated active ADMIN account (or Super Admin wildcard token).
 */
const requireAdminAuth = (req, res, next) => {
  verifyAccessToken(req, res, () => {
    const permissions = req.user?.permissions || {};
    const roleCode = req.user?.roleCode || req.user?.role?.name;
    const isAdmin =
      roleCode === 'ADMIN' ||
      roleCode === 'Super Admin' ||
      roleCode === 'Administrator' ||
      permissions['*']?.includes('*');

    if (!isAdmin) {
      return error(res, 'Admin access required', 403, [], 'AUTH_ADMIN_REQUIRED');
    }
    next();
  });
};

module.exports = { verifyAccessToken, requireAdminAuth };
