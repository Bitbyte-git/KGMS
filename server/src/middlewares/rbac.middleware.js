const { error } = require('../utils/response');

/**
 * CWB v3.2: ADMIN-only authorization check.
 * Allows authenticated ADMIN accounts across all modules while preserving backward compatibility.
 */
const checkPermission = (module, action) => (req, res, next) => {
  const permissions = req.user?.permissions;
  if (!permissions) {
    return error(res, 'Permissions not found in token', 403, [], 'RBAC_NO_PERMISSIONS');
  }

  const roleCode = req.user?.roleCode || req.user?.role?.name;
  const isAdmin =
    roleCode === 'ADMIN' ||
    roleCode === 'Super Admin' ||
    roleCode === 'Administrator' ||
    permissions['*']?.includes('*');

  const modulePerms = permissions[module];
  const hasModuleWildcard = Array.isArray(modulePerms) && modulePerms.includes('*');
  const hasAction = Array.isArray(modulePerms) && modulePerms.includes(action);

  if (!isAdmin && !hasModuleWildcard && !hasAction) {
    return error(
      res,
      `Admin access required to ${action} in ${module}`,
      403,
      [],
      'RBAC_FORBIDDEN'
    );
  }
  next();
};

module.exports = { checkPermission };
