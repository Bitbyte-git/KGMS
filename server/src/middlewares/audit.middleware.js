const logger = require('../config/logger');

/**
 * writeAuditLog(action, entityType) – factory middleware.
 * Records the operation after the controller completes.
 * The controller must set res.locals.auditEntityId for entity-specific logging.
 */
const writeAuditLog = (action, entityType) => async (req, res, next) => {
  // Attach a listener so audit is written after the response is sent
  res.on('finish', async () => {
    if (res.statusCode >= 400) return; // only audit successful operations
    try {
      const AuditLog = require('../modules/users/auditLog.model');
      await AuditLog.create({
        actor: req.user?.userId,
        actorEmail: req.user?.email,
        action,
        module: req.baseUrl?.split('/')[3] || 'unknown',
        entityType,
        entityId: res.locals.auditEntityId || null,
        previousValue: res.locals.auditPreviousValue || null,
        newValue: res.locals.auditNewValue || null,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        businessEdition: req.editionFilter?.businessEdition || req.body?.businessEdition || null,
        timestamp: new Date(),
      });
    } catch (err) {
      logger.error(`Audit log write failed: ${err.message}`);
    }
  });
  next();
};

module.exports = { writeAuditLog };
